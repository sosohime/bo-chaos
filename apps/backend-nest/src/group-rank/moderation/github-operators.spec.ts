import { createHash } from 'node:crypto';
import { GitHubOperators } from './github-operators';

const settings = { clientId: 'test', clientSecret: 'test', repositoryToken: 'repo', callbackUrl: 'https://ops.example/auth/callback' };

it('intersects current write access with contributions by GitHub ID and fails closed when a refresh fails', async () => {
  const time = jest.spyOn(Date, 'now').mockReturnValue(1000);
  const user = (id: number, push: boolean, type = 'User') => ({ id, login: `u${id}`, permissions: { push }, type });
  let collaborators = [user(1, true), user(2, false), user(3, true), user(4, true, 'Bot')];
  const fetcher = jest.fn().mockImplementation(async url =>
    Response.json(String(url).includes('/collaborators') ? collaborators : [user(1, false), user(2, false), user(4, false)]));
  const github = new GitHubOperators(settings, fetcher);
  try {
    expect(await github.members()).toEqual([{ githubId: '1', login: 'u1' }]);
    collaborators = [];
    expect(await github.members()).toHaveLength(1);
    time.mockReturnValue(121_100);
    fetcher.mockImplementationOnce(async () => new Response(null, { status: 403 }));
    await expect(github.members()).rejects.toThrow('GitHub 授权或仓库同步暂时不可用');
    expect(await github.members()).toEqual([]);
  } finally { time.mockRestore(); }
});

it('binds the GitHub callback to its browser, one-time state and PKCE verifier', async () => {
  const fetcher = jest.fn().mockResolvedValueOnce(Response.json({ access_token: 'github-user-token' }))
    .mockResolvedValueOnce(Response.json({ type: 'User', id: 42 }));
  const github = new GitHubOperators(settings, fetcher);
  const login = github.begin();
  await expect(github.signIn('code', login.state, 'wrong')).rejects.toThrow('登录已过期');
  expect(fetcher).not.toHaveBeenCalled();
  expect(await github.signIn('code', login.state, login.state)).toBe('42');
  const body: URLSearchParams = fetcher.mock.calls[0][1].body;
  const verifier = body.get('code_verifier')!;
  expect(new URL(login.url).searchParams.get('code_challenge')).toBe(createHash('sha256').update(verifier).digest('base64url'));
  await expect(github.signIn('code', login.state, login.state)).rejects.toThrow('登录已过期');
});
