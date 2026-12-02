import { lstatSync } from 'node:fs';
import { dirname, isAbsolute } from 'node:path';
import { once } from 'node:events';
import { config } from 'dotenv';
import { PrismaClient } from '@mono/prisma-client';
import { createReviewServer } from './review.server';
import { GroupRankReviewService } from './review.service';

async function start() {
  const envFile = process.env.GROUP_RANK_ENV_FILE;
  if (!envFile || config({ path: envFile, override: true }).error)
    throw new Error('Private group notebook configuration is required');

  const appId = process.env.GROUP_RANK_APP_ID || '';
  if (!/^wx[0-9a-f]{16}$/.test(appId) || new URL(process.env.DATABASE_URL || '').pathname !== '/group_rank_test')
    throw new Error('Select the independent GroupRank database and app');
  const socket = process.env.GROUP_RANK_REVIEW_SOCKET || '';
  const localPort = Number(process.env.GROUP_RANK_REVIEW_LOCAL_PORT || 13025);
  if (!isAbsolute(socket) || !Number.isInteger(localPort) || localPort < 1024 || localPort > 65535)
    throw new Error('Set an absolute Unix socket path and a valid tunnel port');
  const directory = lstatSync(dirname(socket));
  if (!directory.isDirectory() || directory.uid !== process.getuid?.() || (directory.mode & 0o077) !== 0)
    throw new Error('The socket directory must be private to the process owner');

  process.umask(0o077);
  const db = new PrismaClient();
  const server = createReviewServer(new GroupRankReviewService(db, appId), localPort);
  try {
    await db.$connect();
    await once(server.listen(socket), 'listening');
  } catch {
    await db.$disconnect();
    throw new Error('Unable to start review service. Check the database and socket');
  }
  const stop = () => server.close(() => { void db.$disconnect(); });
  process.once('SIGTERM', stop);
  process.once('SIGINT', stop);
  console.log(`GroupRank review is ready for an SSH tunnel to http://127.0.0.1:${localPort}/`);
}

void start().catch(error => {
  console.error(error instanceof Error && error.name !== 'TypeError' ? error.message : 'Invalid review runtime configuration');
  process.exitCode = 1;
});
