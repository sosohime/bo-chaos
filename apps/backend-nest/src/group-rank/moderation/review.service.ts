import { ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma, PrismaClient } from '@mono/prisma-client';

const pageSize = 20;

const reportFields = {
  id: true,
  boardId: true,
  reason: true,
  createdAt: true,
  reviewDecision: true,
  reviewedAt: true,
  board: {
    select: {
      templateSnapshot: true,
      deletedAt: true,
      moderationHiddenAt: true,
    },
  },
} satisfies Prisma.GroupRankReportSelect;

type ReviewReport = Prisma.GroupRankReportGetPayload<{ select: typeof reportFields }>;
export type ReviewAction = 'keep' | 'hide' | 'restore';
export type ReviewTab = 'pending' | 'history';

export function canRestoreReport(report: ReviewReport) {
  return report.reviewDecision === 'hidden' && !!report.board.moderationHiddenAt &&
    report.reviewedAt?.getTime() === report.board.moderationHiddenAt.getTime();
}

export class GroupRankReviewService {
  constructor(
    private readonly db: PrismaClient,
    private readonly appId: string,
  ) {}

  private scope() {
    return { board: { space: { appId: this.appId } } };
  }

  async list(tab: ReviewTab, requestedPage: number) {
    const scope = this.scope();
    const pending = { reviewDecision: null, board: { ...scope.board, deletedAt: null } };
    const history = { ...scope, OR: [{ reviewDecision: { not: null } }, { board: { deletedAt: { not: null } } }] };
    return this.db.$transaction(async (tx) => {
      const [pendingCount, historyCount] = await Promise.all([
        tx.groupRankReport.count({ where: pending }),
        tx.groupRankReport.count({ where: history }),
      ]);
      const total = tab === 'pending' ? pendingCount : historyCount;
      const pages = Math.max(1, Math.ceil(total / pageSize));
      const page = Math.min(requestedPage, pages);
      const reports = await tx.groupRankReport.findMany({
        where: tab === 'pending' ? pending : history,
        select: reportFields,
        orderBy: tab === 'pending' ? [{ createdAt: 'desc' }, { id: 'desc' }]
          : [{ reviewedAt: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      });
      return { reports, pendingCount, historyCount, page, pages };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
  }

  async decide(reportId: string, action: ReviewAction, expectedReason: string, audit: { actorId: string; note: string }) {
    return this.db.$transaction(async (tx) => {
      const where = { id: reportId, ...this.scope() };
      const candidate = await tx.groupRankReport.findFirst({ where, select: { boardId: true } });
      if (!candidate) throw new NotFoundException('这条举报已不存在。');
      await tx.$queryRaw`SELECT "id" FROM "GroupRankBoard" WHERE "id" = ${candidate.boardId} FOR UPDATE`;
      const report: ReviewReport | null = await tx.groupRankReport.findFirst({ where, select: reportFields });
      if (!report) throw new NotFoundException('这条举报已不存在。');
      if (report.reason !== expectedReason) throw new ConflictException('举报原因已更新，请重新查看。');

      await tx.groupRankReviewAudit.create({ data: {
        appId: this.appId, actorId: audit.actorId, action, targetId: report.boardId,
        details: { reportId, reason: report.reason, note: audit.note,
          from: report.reviewDecision || 'pending',
          to: action === 'hide' ? 'hidden' : action === 'keep' ? 'kept' : 'restored',
        },
      } });

      if (action === 'restore') {
        if (!canRestoreReport(report))
          throw new ConflictException('榜单已更新，请重新查看。');
        await tx.groupRankBoard.update({
          where: { id: report.boardId },
          data: { deletedAt: null, moderationHiddenAt: null },
        });
        return;
      }

      if (report.reviewDecision || report.board.deletedAt)
        throw new ConflictException('这条举报已处理，请刷新队列。');
      const reviewedAt = new Date();
      if (action === 'keep') {
        await tx.groupRankReport.update({ where: { id: reportId }, data: { reviewDecision: 'kept', reviewedAt } });
        return;
      }

      await tx.groupRankBoard.update({
        where: { id: report.boardId },
        data: { deletedAt: reviewedAt, moderationHiddenAt: reviewedAt },
      });
      await tx.groupRankReport.updateMany({
        where: { boardId: report.boardId, reviewDecision: null },
        data: { reviewDecision: 'hidden', reviewedAt },
      });
    });
  }
}

export type ReviewQueue = Awaited<ReturnType<GroupRankReviewService['list']>>;
