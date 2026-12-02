import request = require('supertest');
import { createReviewServer } from './review.server';

it('escapes board content and only accepts an authorized form on the forwarded origin', async () => {
  const origin = 'http://127.0.0.1:13025';
  const now = new Date();
  const decide = jest.fn().mockResolvedValue(undefined);
  const list = jest.fn().mockResolvedValue({
    pendingCount: 1, historyCount: 0, page: 1, pages: 1,
    reports: [{
      id: 'reporta', boardId: 'boarda', reason: 'privacy', createdAt: now,
      reviewDecision: null, reviewedAt: null,
      board: { templateSnapshot: { name: '<script>bad</script>' }, deletedAt: null, moderationHiddenAt: null },
    }],
  });
  const server = createReviewServer({ decide, list }, 13025);
  const host = '127.0.0.1:13025';
  await request(server).get('/').set('Host', 'bad.example').expect(403);
  const page = await request(server).get('/').set('Host', host).expect(200);
  expect(page.headers['cache-control']).toBe('no-store');
  expect(page.text).toContain('&lt;script&gt;bad&lt;/script&gt;');
  expect(page.text).not.toContain('<script>');
  expect(list).toHaveBeenCalledWith('pending', 1);
  const token = page.text.match(/name="token" value="([^"]+)"/)?.[1];
  expect(token).toBeTruthy();
  const body = { token, report: 'reporta', reason: 'privacy', action: 'hide' };
  await request(server).post('/review').set('Host', host).set('Origin', 'https://bad.example').type('form').send(body).expect(403);
  await request(server).post('/review').set('Host', host).set('Origin', origin).type('form').send({ ...body, token: 'wrong-token' }).expect(403);
  expect(decide).not.toHaveBeenCalled();
  await request(server).post('/review').set('Host', host).set('Origin', origin).type('form').send(body)
    .expect(303).expect('Location', '/?tab=pending&page=1&notice=hide');
  expect(decide).toHaveBeenCalledWith('reporta', 'hide', 'privacy');
});
