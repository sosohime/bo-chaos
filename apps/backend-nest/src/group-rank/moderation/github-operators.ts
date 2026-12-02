import { createHash, randomBytes } from 'node:crypto';
import { ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';

const githubApi = 'https://api.github.com';
const repository = 'sosohime/bo-chaos';
const cacheLifetime = 120_000;
const oauthLifetime = 300_000;

export type GitHubOperator = { githubId: string; login: string };

export class GitHubOperators {
  private readonly logins = new Map<string, { verifier: string; expires: number }>();
  private cache?: { members: GitHubOperator[]; expires: number };
  private refreshing?: Promise<GitHubOperator[]>;

  constructor(private readonly settings: {
    clientId: string;
    clientSecret: string;
    repositoryToken: string;
    callbackUrl: string;
  }, private readonly fetcher = fetch) {}

  begin() {
    const now = Date.now();
    for (const [key, login] of this.logins) if (login.expires <= now) this.logins.delete(key);
    if (this.logins.size >= 500) throw new ServiceUnavailableException('登录请求过多，请稍后重试。');
    const state = randomBytes(32).toString('base64url');
    const verifier = randomBytes(32).toString('base64url');
    this.logins.set(state, { verifier, expires: now + oauthLifetime });
    const query = new URLSearchParams({
      client_id: this.settings.clientId,
      redirect_uri: this.settings.callbackUrl,
      state,
      code_challenge: createHash('sha256').update(verifier).digest('base64url'),
      code_challenge_method: 'S256',
    });
    return { state, url: `https://github.com/login/oauth/authorize?${query}` };
  }

  async signIn(code: string, state: string, browserState: string) {
    if (!code || code.length > 512 || !state || state !== browserState)
      throw new UnauthorizedException('登录已过期，请重新登录。');
    const login = this.logins.get(state);
    this.logins.delete(state);
    if (!login || login.expires <= Date.now()) throw new UnauthorizedException('登录已过期，请重新登录。');
    const session = await this.json('https://github.com/login/oauth/access_token', {
      method: 'POST',
      body: new URLSearchParams({
        client_id: this.settings.clientId, client_secret: this.settings.clientSecret,
        code, redirect_uri: this.settings.callbackUrl, code_verifier: login.verifier,
      }),
      headers: { Accept: 'application/json' },
    });
    if (typeof session?.access_token !== 'string' || !session.access_token)
      throw new UnauthorizedException('GitHub 未完成授权，请重新登录。');
    const user = await this.api('/user', session.access_token);
    if (!Number.isSafeInteger(user?.id) || user.id <= 0 || user.type !== 'User')
      throw new UnauthorizedException('需要用个人 GitHub 账号登录。');
    return String(user.id);
  }

  members() {
    if (this.cache && this.cache.expires > Date.now()) return Promise.resolve(this.cache.members);
    if (!this.refreshing) {
      this.refreshing = this.refresh().finally(() => { this.refreshing = undefined; });
    }
    return this.refreshing;
  }

  private async repositoryUsers(resource: 'contributors' | 'collaborators') {
    const rows: Array<{ id: number; login: string; type: string; permissions?: { push?: boolean } }> = [];
    for (let page = 1; page <= 100; page++) {
      const records = await this.api(`/repos/${repository}/${resource}?per_page=100&page=${page}`, this.settings.repositoryToken);
      if (!Array.isArray(records) || records.length > 100)
        throw new ServiceUnavailableException('GitHub 返回的仓库成员数据无效。');
      rows.push(...records);
      if (records.length < 100) return rows;
    }
    throw new ServiceUnavailableException('GitHub 仓库成员列表超出同步范围。');
  }

  private async refresh() {
    const [contributors, collaborators] = await Promise.all([
      this.repositoryUsers('contributors'), this.repositoryUsers('collaborators'),
    ]);
    const contributedIds = new Set(contributors.filter(user => user?.type === 'User').map(user => user.id));
    const members = collaborators
      .filter(user => user?.type === 'User' && user.permissions?.push === true &&
        Number.isSafeInteger(user.id) && user.id > 0 && typeof user.login === 'string' && contributedIds.has(user.id))
      .map(user => ({ githubId: String(user.id), login: user.login }));
    this.cache = { members, expires: Date.now() + cacheLifetime };
    return members;
  }

  private api(path: string, token: string) {
    return this.json(`${githubApi}${path}`, {
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'bo-chaos-operations' },
    });
  }

  private async json(url: string, request: RequestInit) {
    try {
      const response = await this.fetcher(url, { ...request, redirect: 'error', signal: AbortSignal.timeout(7000) });
      if (!response.ok) throw new Error('GitHub request failed');
      return await response.json();
    } catch {
      throw new ServiceUnavailableException('GitHub 授权或仓库同步暂时不可用，请稍后重试。');
    }
  }
}
