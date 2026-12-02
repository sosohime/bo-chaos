import { timingSafeEqual } from 'node:crypto';
import { createServer, IncomingMessage, ServerResponse } from 'node:http';
import { HttpException } from '@nestjs/common';
import { formToken, isOperatorRole, maxSessionAge, type ReviewAuthService } from './review-auth.service';
import { operatorsPage, reviewError, reviewLogin, reviewPage } from './review.page';
import type { GroupRankReviewService, ReviewTab } from './review.service';

type ReviewOperations = Pick<GroupRankReviewService, 'list' | 'decide'>;
type Authentication = Pick<ReviewAuthService, 'begin' | 'signIn' | 'authenticate' | 'signOut' | 'directory' | 'changeRole'>;

const tabFrom = (value: string | null): ReviewTab => value === 'history' ? 'history' : 'pending';
const pageFrom = (value: string | null) => value && /^[1-9][0-9]{0,5}$/.test(value) ? Number(value) : 1;

function reply(response: ServerResponse, status: number, body: string) {
  response.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
  response.end(body);
}

function redirect(response: ServerResponse, location: string) {
  response.writeHead(303, { Location: location }).end();
}

function readCookie(request: IncomingMessage, name: string) {
  const prefix = name + '=';
  return request.headers.cookie?.split(';').map(part => part.trim())
    .find(part => part.startsWith(prefix))?.slice(prefix.length) || '';
}

export function createReviewServer(service: ReviewOperations, auth: Authentication, site: URL) {
  const origin = site.origin;
  const secure = site.protocol === 'https:';
  const sessionName = secure ? '__Host-group-rank-ops' : 'group-rank-ops';
  const stateName = secure ? '__Host-group-rank-oauth' : 'group-rank-oauth';
  const cookie = (name: string, value: string, age: number) =>
    `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure ? '; Secure' : ''}`;

  async function handle(request: IncomingMessage, response: ServerResponse) {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
    response.setHeader('Referrer-Policy', 'same-origin');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    if (secure) response.setHeader('Strict-Transport-Security', 'max-age=31536000');
    const url = new URL(request.url || '/', origin);
    if (request.headers.host !== site.host || url.origin !== origin)
      return reply(response, 403, reviewError('请从运营入口打开审核页。'));

    if (request.method === 'GET' && url.pathname === '/auth/callback') {
      response.setHeader('Set-Cookie', cookie(stateName, '', 0));
      const session = await auth.signIn(url.searchParams.get('code') || '', url.searchParams.get('state') || '', readCookie(request, stateName));
      response.setHeader('Set-Cookie', [cookie(stateName, '', 0), cookie(sessionName, session, maxSessionAge)]);
      return redirect(response, '/');
    }
    if (request.headers['sec-fetch-site'] === 'cross-site' && request.method !== 'GET')
      return reply(response, 403, reviewError('请从审核页重新提交。'));
    if (request.method === 'GET' && url.pathname === '/auth/login') {
      const login = auth.begin();
      response.setHeader('Set-Cookie', cookie(stateName, login.state, 300));
      return redirect(response, login.url);
    }

    const session = readCookie(request, sessionName);
    const operator = await auth.authenticate(session);
    if (!operator) return reply(response, request.method === 'GET' ? 200 : 401, reviewLogin());
    const token = formToken(session);

    if (request.method === 'GET' && url.pathname === '/') {
      const tab = tabFrom(url.searchParams.get('tab'));
      const queue = await service.list(tab, pageFrom(url.searchParams.get('page')));
      return reply(response, 200, reviewPage(queue, tab, token, operator, url.searchParams.get('notice') || ''));
    }
    if (url.pathname === '/operators' && operator.role !== 'admin')
      return reply(response, 403, reviewError('只有管理员可以管理运营权限。'));
    if (request.method === 'GET' && url.pathname === '/operators') {
      return reply(response, 200, operatorsPage(await auth.directory(), operator, token, url.searchParams.get('saved') === '1'));
    }
    if (request.method !== 'POST' || !['/review', '/operators', '/logout'].includes(url.pathname))
      return reply(response, 404, reviewError('没有找到该页面。'));
    if (url.pathname === '/review' && operator.role === 'viewer')
      return reply(response, 403, reviewError('只读账号可以查看举报。'));
    if (request.headers.origin !== origin)
      return reply(response, 403, reviewError('请从审核页重新提交。'));
    if (!request.headers['content-type']?.startsWith('application/x-www-form-urlencoded'))
      return reply(response, 415, reviewError('不支持的表单格式。'));

    const length = Number(request.headers['content-length']);
    if (!Number.isInteger(length) || length < 1 || length > 4096)
      return reply(response, 413, reviewError('表单数据超出限制。'));
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(chunk);
    const form = new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
    const received = Buffer.from(form.get('token') || '');
    if (received.length !== token.length || !timingSafeEqual(received, Buffer.from(token)))
      return reply(response, 403, reviewError('页面已过期，请重新打开再处理。'));

    if (url.pathname === '/logout') {
      await auth.signOut(session);
      response.setHeader('Set-Cookie', cookie(sessionName, '', 0));
      return redirect(response, '/');
    }
    if (url.pathname === '/operators') {
      const githubId = form.get('githubId') || '';
      const role = form.get('role');
      if (!/^[1-9][0-9]{0,15}$/.test(githubId) || !isOperatorRole(role))
        return reply(response, 400, reviewError('请选择有效的账号和角色。'));
      await auth.changeRole(operator, githubId, role);
      return redirect(response, '/operators?saved=1');
    }

    const action = form.get('action');
    const report = form.get('report') || '';
    const reason = form.get('reason') || '';
    const note = (form.get('note') || '').trim();
    if ((action !== 'keep' && action !== 'hide' && action !== 'restore') ||
        !/^[a-z0-9]{1,80}$/.test(report) || !['privacy', 'inappropriate', 'other'].includes(reason))
      return reply(response, 400, reviewError('举报信息无效，请从队列重新选择。'));
    if ((action !== 'keep' && !note) || note.length > 240)
      return reply(response, 400, reviewError('请填写处理理由，最多 240 字。'));

    await service.decide(report, action, reason, { actorId: operator.githubId, note });
    const query = new URLSearchParams({
      tab: tabFrom(form.get('tab')), page: String(pageFrom(form.get('page'))), notice: action,
    });
    return redirect(response, `/?${query}`);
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
