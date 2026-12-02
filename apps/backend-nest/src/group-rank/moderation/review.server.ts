import { randomBytes, timingSafeEqual } from 'node:crypto';
import { createServer, IncomingMessage, ServerResponse } from 'node:http';
import { HttpException } from '@nestjs/common';
import { reviewError, reviewPage } from './review.page';
import type { GroupRankReviewService, ReviewTab } from './review.service';

type ReviewOperations = Pick<GroupRankReviewService, 'list' | 'decide'>;

const maxFormBytes = 2048;
const tabFrom = (value: string | null): ReviewTab => value === 'history' ? 'history' : 'pending';
const pageFrom = (value: string | null) => value && /^[1-9][0-9]{0,5}$/.test(value) ? Number(value) : 1;

function reply(response: ServerResponse, status: number, body: string) {
  response.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
  response.end(body);
}

export function createReviewServer(service: ReviewOperations, localPort: number) {
  const host = `127.0.0.1:${localPort}`;
  const origin = `http://${host}`;
  const token = randomBytes(32).toString('base64url');

  async function handle(request: IncomingMessage, response: ServerResponse) {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
    response.setHeader('Referrer-Policy', 'same-origin');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    const url = new URL(request.url || '/', origin);
    if (request.headers.host !== host || url.origin !== origin || request.headers['sec-fetch-site'] === 'cross-site') {
      return reply(response, 403, reviewError('请通过本机 SSH 转发打开审核页。'));
    }

    if (request.method === 'GET' && url.pathname === '/') {
      const tab = tabFrom(url.searchParams.get('tab'));
      const queue = await service.list(tab, pageFrom(url.searchParams.get('page')));
      return reply(response, 200, reviewPage(queue, tab, token, url.searchParams.get('notice') || ''));
    }
    if (request.method !== 'POST' || url.pathname !== '/review')
      return reply(response, 404, reviewError('没有找到该页面。'));
    if (request.headers.origin !== origin)
      return reply(response, 403, reviewError('请从审核页重新提交。'));
    if (!request.headers['content-type']?.startsWith('application/x-www-form-urlencoded'))
      return reply(response, 415, reviewError('不支持的表单格式。'));

    const length = Number(request.headers['content-length']);
    if (!Number.isInteger(length) || length < 1 || length > maxFormBytes)
      return reply(response, 413, reviewError('表单数据超出限制。'));
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(chunk);
    const form = new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
    const received = Buffer.from(form.get('token') || '');
    if (received.length !== token.length || !timingSafeEqual(received, Buffer.from(token)))
      return reply(response, 403, reviewError('页面已过期，请重新打开再处理。'));

    const action = form.get('action');
    const report = form.get('report') || '';
    const reason = form.get('reason') || '';
    if ((action !== 'keep' && action !== 'hide' && action !== 'restore') ||
        !/^[a-z0-9]{1,80}$/.test(report) || !['privacy', 'inappropriate', 'other'].includes(reason))
      return reply(response, 400, reviewError('举报信息无效，请从队列重新选择。'));

    await service.decide(report, action, reason);
    const query = new URLSearchParams({
      tab: tabFrom(form.get('tab')), page: String(pageFrom(form.get('page'))), notice: action,
    });
    response.writeHead(303, { Location: `/?${query}` }).end();
  }

  return createServer({ requestTimeout: 10_000 }, (request, response) => {
    void handle(request, response).catch(error => {
      if (response.headersSent || response.destroyed) return;
      if (error instanceof HttpException)
        reply(response, error.getStatus(), reviewError(error.message));
      else if (error instanceof TypeError && error.message === 'Invalid URL')
        reply(response, 400, reviewError('请求地址无效。'));
      else {
        console.error('GroupRank review request failed');
        reply(response, 503, reviewError('举报队列暂时不可用，请稍后刷新。'));
      }
    });
  });
}
