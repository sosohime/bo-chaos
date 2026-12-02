import { createHash, randomBytes } from 'node:crypto';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import type { PrismaClient } from '@mono/prisma-client';
import type { GitHubOperators } from './github-operators';

export const operatorRoles = ['viewer', 'reviewer', 'admin', 'disabled'] as const;
export type OperatorRole = typeof operatorRoles[number];
export type Operator = { githubId: string; login: string; role: Exclude<OperatorRole, 'disabled'> };
export const maxSessionAge = 8 * 3600;

export const isOperatorRole = (role: unknown): role is OperatorRole => operatorRoles.some(value => value === role);
const digest = (value: string) => createHash('sha256').update(value).digest('hex');
export const formToken = (session: string) => digest(`form:${session}`);
const validSession = (value: string) => /^[A-Za-z0-9_-]{43}$/.test(value);

export class ReviewAuthService {
  constructor(
    private readonly db: PrismaClient,
    private readonly appId: string,
    private readonly bootstrapOwnerId: string,
    private readonly github: Pick<GitHubOperators, 'begin' | 'signIn' | 'members'>,
  ) {}

  begin() { return this.github.begin(); }

  async signIn(code: string, state: string, browserState: string) {
    const githubId = await this.github.signIn(code, state, browserState);
    if (!await this.operator(githubId)) throw new ForbiddenException('这个 GitHub 账号没有小本儿运营权限。');
    const session = randomBytes(32).toString('base64url');
    const now = new Date();
    await this.db.$transaction([
      this.db.groupRankOperatorSession.deleteMany({ where: { appId: this.appId, expiresAt: { lte: now } } }),
      this.db.groupRankOperatorSession.create({ data: {
        appId: this.appId, githubId, tokenHash: digest(session), expiresAt: new Date(now.getTime() + maxSessionAge * 1000),
      } }),
    ]);
    return session;
  }

  async authenticate(session: string) {
    if (!validSession(session)) return null;
    const record = await this.db.groupRankOperatorSession.findFirst({
      where: { tokenHash: digest(session), appId: this.appId, expiresAt: { gt: new Date() } },
      select: { githubId: true },
    });
    if (!record) return null;
    const operator = await this.operator(record.githubId);
    if (!operator) await this.signOut(session);
    return operator;
  }

  private async operator(githubId: string): Promise<Operator | null> {
    const members = await this.github.members();
    const member = members.find(person => person.githubId === githubId);
    if (!member) return null;
    if (githubId === this.bootstrapOwnerId) return { ...member, role: 'admin' };
    const grant = await this.db.groupRankOperator.findUnique({ where: { appId_githubId: { appId: this.appId, githubId } } });
    const role = grant?.role ?? 'viewer';
    return isOperatorRole(role) && role !== 'disabled' ? { ...member, role } : null;
  }

  async signOut(session: string) {
    if (validSession(session)) await this.db.groupRankOperatorSession.deleteMany({ where: { tokenHash: digest(session), appId: this.appId } });
  }

  async directory() {
    const [members, grants, audit] = await Promise.all([
      this.github.members(),
      this.db.groupRankOperator.findMany({ where: { appId: this.appId } }),
      this.db.groupRankReviewAudit.findMany({ where: { appId: this.appId }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: 20 }),
    ]);
    const roles = new Map(grants.map(grant => [grant.githubId, grant.role]));
    return { audit, members: members.map(member => ({
      ...member,
      owner: member.githubId === this.bootstrapOwnerId,
      role: member.githubId === this.bootstrapOwnerId ? 'admin' : roles.get(member.githubId) || 'viewer',
    })) };
  }

  async changeRole(actor: Operator, githubId: string, role: OperatorRole) {
    if (actor.role !== 'admin' || githubId === actor.githubId || githubId === this.bootstrapOwnerId)
      throw new ForbiddenException('这个账号的权限不能在这里修改。');
    if (!(await this.github.members()).some(member => member.githubId === githubId))
      throw new NotFoundException('该账号已不在本仓库的同步名单中。');
    await this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(hashtext(${`group-rank-operators:${this.appId}`}))`;
      if (actor.githubId !== this.bootstrapOwnerId) {
        const current = await tx.groupRankOperator.findUnique({ where: { appId_githubId: { appId: this.appId, githubId: actor.githubId } } });
        if (current?.role !== 'admin') throw new ForbiddenException('你的运营权限已变更，请刷新页面。');
      }
      const where = { appId_githubId: { appId: this.appId, githubId } };
      const previous = await tx.groupRankOperator.findUnique({ where });
      if ((previous?.role || 'viewer') === role) return;
      await tx.groupRankOperator.upsert({ where, create: { appId: this.appId, githubId, role }, update: { role } });
      if (role === 'disabled') await tx.groupRankOperatorSession.deleteMany({ where: { appId: this.appId, githubId } });
      await tx.groupRankReviewAudit.create({ data: {
        appId: this.appId, actorId: actor.githubId, action: 'role', targetId: githubId, details: { from: previous?.role || 'viewer', to: role },
      } });
    });
  }
}
