import { once } from 'node:events';
import { config } from 'dotenv';
import { PrismaClient } from '@mono/prisma-client';
import { GitHubOperators } from './github-operators';
import { ReviewAuthService } from './review-auth.service';
import { createReviewServer } from './review.server';
import { GroupRankReviewService } from './review.service';

async function start() {
  const envFile = process.env.GROUP_RANK_ENV_FILE;
  if (!envFile || config({ path: envFile, override: true }).error)
    throw new Error('Private group notebook configuration is required');

  const appId = process.env.GROUP_RANK_APP_ID || '';
  if (!/^wx[0-9a-f]{16}$/.test(appId) || new URL(process.env.DATABASE_URL || '').pathname !== '/group_rank_test')
    throw new Error('Select the independent GroupRank database and app');
  const site = new URL(process.env.GROUP_RANK_REVIEW_ORIGIN || '');
  if (site.href !== site.origin + '/' || (site.protocol !== 'https:' && site.origin !== 'http://127.0.0.1:' + site.port))
    throw new Error('Set the review origin to HTTPS or a local 127.0.0.1 URL with a port');
  const localPort = Number(process.env.GROUP_RANK_REVIEW_LISTEN_PORT || 13025);
  if (!Number.isInteger(localPort) || localPort < 1024 || localPort > 65535)
    throw new Error('Set a valid review loopback port');

  const clientId = process.env.GROUP_RANK_REVIEW_GITHUB_CLIENT_ID;
  const clientSecret = process.env.GROUP_RANK_REVIEW_GITHUB_CLIENT_SECRET;
  const repositoryToken = process.env.GROUP_RANK_REVIEW_GITHUB_REPO_TOKEN;
  const owner = process.env.GROUP_RANK_REVIEW_OWNER_GITHUB_ID || '';
  if (!clientId || !clientSecret || !repositoryToken || !/^[1-9][0-9]{0,15}$/.test(owner))
    throw new Error('Configure GitHub OAuth, repository metadata access and the first operator');

  const github = new GitHubOperators({ clientId, clientSecret, repositoryToken, callbackUrl: site.origin + '/auth/callback' });
  const db = new PrismaClient();
  const auth = new ReviewAuthService(db, appId, owner, github);
  const server = createReviewServer(new GroupRankReviewService(db, appId), auth, site);
  try {
    await db.$connect();
    await db.groupRankOperatorSession.findFirst({ select: { tokenHash: true } });
    await db.groupRankOperator.findFirst({ select: { role: true } });
    await db.groupRankReviewAudit.findFirst({ select: { id: true } });
    await once(server.listen(localPort, '127.0.0.1'), 'listening');
  } catch {
    await db.$disconnect();
    throw new Error('Unable to start review service. Check the database and loopback port');
  }
  const stop = () => server.close(() => { void db.$disconnect(); });
  process.once('SIGTERM', stop);
  process.once('SIGINT', stop);
  console.log(`GroupRank review is listening on loopback for ${site.origin}`);
}

void start().catch(error => {
  console.error(error instanceof Error && error.name !== 'TypeError' ? error.message : 'Invalid review runtime configuration');
  process.exitCode = 1;
});
