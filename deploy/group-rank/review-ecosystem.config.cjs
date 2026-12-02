const path = require('node:path');

const root = '/usr/soso/group-rank';
const release = process.env.GROUP_RANK_RELEASE_ROOT || path.join(root, 'current');

module.exports = {
  apps: [{
    name: 'group-rank-review',
    cwd: path.join(release, 'apps/backend-nest'),
    script: 'dist/group-rank/moderation/main.js',
    exec_mode: 'fork',
    instances: 1,
    restart_delay: 3000,
    max_memory_restart: '128M',
    env: {
      NODE_ENV: 'production',
      GROUP_RANK_ENV_FILE: path.join(root, 'shared/review.env'),
    },
  }],
};
