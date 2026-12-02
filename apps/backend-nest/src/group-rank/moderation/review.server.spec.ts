import request = require('supertest');
import { formToken } from './review-auth.service';
import { createReviewServer } from './review.server';

it('serves a login page and enforces each role, the origin and the authenticated form token', async () => {
  const origin = 'https://ops.example';
  const host = 'ops.example';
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
  const auth = {
    begin: jest.fn().mockReturnValue({state: 'signed-state', url: 'https://github.com/login/oauth/authorize'}),
    signIn: jest.fn().mockResolvedValue('viewer'),
    authenticate: jest.fn().mockImplementation(async session =>
      ['viewer','reviewer','admin'].includes(session) ? { githubId: '42', login: 'member', role: session } : null),
    signOut: jest.fn(),
    directory: jest.fn().mockResolvedValue({ members: [], audit: [] }),
    changeRole: jest.fn(),
  };
  const server = createReviewServer({ decide, list }, auth, new URL(origin));
  await request(server).get('/').set('Host', 'bad.example').expect(403);
  const guest = await request(server).get('/').set('Host', host).expect(200);
  expect(guest.text).toContain('使用 GitHub 登录');
  expect(list).not.toHaveBeenCalled();
  const login = await request(server).get('/auth/login').set('Host', host).expect(303);
  expect(login.headers['set-cookie'][0]).toContain('SameSite=Lax; Max-Age=300; Secure');
  const callback = await request(server).get('/auth/callback?state=signed-state&code=github-code')
    .set('Host', host).set('Sec-Fetch-Site', 'cross-site').set('Cookie', '__Host-group-rank-oauth=signed-state').expect(303);
  expect(callback.headers['set-cookie'][1]).toContain('__Host-group-rank-ops=viewer; Path=/; HttpOnly');
  expect(auth.signIn).toHaveBeenCalledWith('github-code', 'signed-state', 'signed-state');

  const cookie = (role: string) => '__Host-group-rank-ops=' + role;
  const read = await request(server).get('/').set('Host', host).set('Cookie', cookie('viewer')).expect(200);
  expect(read.text).toContain('&lt;script&gt;bad&lt;/script&gt;');
  expect(read.text).not.toContain('<script>');
  expect(read.text).not.toContain('确认下架');
  expect(read.headers['cache-control']).toBe('no-store');
  await request(server).get('/operators').set('Host', host).set('Cookie', cookie('reviewer')).expect(403);
  await request(server).get('/operators').set('Host', host).set('Cookie', cookie('admin')).expect(200);
  await request(server).post('/operators').set('Host', host).set('Cookie', cookie('admin'))
    .set('Origin', origin).type('form').send({ token: formToken('admin'), githubId: '43', role: 'reviewer' }).expect(303);
  expect(auth.changeRole).toHaveBeenCalledWith(expect.objectContaining({githubId: '42', role: 'admin'}), '43', 'reviewer');

  const write = (role: string, requestOrigin: string) => request(server).post('/review')
    .set('Host', host).set('Cookie', cookie(role)).set('Origin', requestOrigin).type('form');
  const body = { token: formToken('reviewer'), report: 'reporta', reason: 'privacy', action: 'hide', note: '含隐私信息' };
  await write('viewer', origin).send({ ...body, token: formToken('viewer') }).expect(403);
  await write('reviewer', 'https://bad.example').send(body).expect(403);
  await write('reviewer', origin).send({ ...body, token: 'wrong-token' }).expect(403);
  await write('reviewer', origin).send({ ...body, note: '' }).expect(400);
  expect(decide).not.toHaveBeenCalled();
  await write('reviewer', origin).send(body).expect(303).expect('Location', '/?tab=pending&page=1&notice=hide');
  expect(decide).toHaveBeenCalledWith('reporta', 'hide', 'privacy', { actorId: '42', note: '含隐私信息' });
});
