#!/usr/bin/env bash
set -euo pipefail
umask 077

if [[ $EUID != 0 || ! -t 0 ]]; then
  printf '%s\n' 'Run this interactively as the GroupRank server operator.' >&2
  exit 1
fi

root=/usr/soso/group-rank
target=$root/shared/review.env
if [[ -e $target || -L $target ]]; then
  printf '%s\n' 'Review configuration already exists. Use the server editor to rotate credentials.' >&2
  exit 1
fi

read -r -p 'GitHub OAuth Client ID: ' OPS_CLIENT_ID
read -rs -p 'GitHub OAuth Client Secret: ' OPS_CLIENT_SECRET
printf '\n'
read -rs -p 'GitHub fine-grained bo-chaos Metadata read token: ' OPS_REPO_TOKEN
printf '\n'
if [[ ! $OPS_CLIENT_ID =~ ^[A-Za-z0-9_]+$ || ! $OPS_CLIENT_SECRET =~ ^[A-Za-z0-9_]+$ || ! $OPS_REPO_TOKEN =~ ^github_pat_[A-Za-z0-9_]+$ ]]; then
  printf '%s\n' 'Check the OAuth app credentials and fine-grained token.' >&2
  exit 1
fi

tmp=$(mktemp "$root/shared/.review-env.XXXXXX")
trap 'rm -f -- "$tmp"' EXIT
export OPS_CLIENT_ID OPS_CLIENT_SECRET OPS_REPO_TOKEN
node - "$root" "$tmp" <<'JS'
const fs = require('node:fs');
const [root, target] = process.argv.slice(2);
const { parse } = require(root + '/current/apps/backend-nest/node_modules/dotenv');

(async () => {
  const current = parse(fs.readFileSync(root + '/shared/runtime.env'));
  if (current.GROUP_RANK_APP_ID !== 'wxe185bc2feabae6a8' ||
      new URL(current.DATABASE_URL).pathname !== '/group_rank_test') throw Error();
  const response = await fetch('https://api.github.com/repos/sosohime/bo-chaos/collaborators?per_page=1', {
    headers: {
      Authorization: 'Bearer ' + process.env.OPS_REPO_TOKEN,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'bo-chaos-operations',
    },
    redirect: 'error', signal: AbortSignal.timeout(7000),
  });
  if (!response.ok || !Array.isArray(await response.json())) throw Error();
  const values = {
    DATABASE_URL: current.DATABASE_URL,
    GROUP_RANK_APP_ID: current.GROUP_RANK_APP_ID,
    GROUP_RANK_REVIEW_ORIGIN: 'https://ops.yuanbo.online',
    GROUP_RANK_REVIEW_OWNER_GITHUB_ID: '13673257',
    GROUP_RANK_REVIEW_GITHUB_CLIENT_ID: process.env.OPS_CLIENT_ID,
    GROUP_RANK_REVIEW_GITHUB_CLIENT_SECRET: process.env.OPS_CLIENT_SECRET,
    GROUP_RANK_REVIEW_GITHUB_REPO_TOKEN: process.env.OPS_REPO_TOKEN,
  };
  const contents = Object.entries(values).map(([name, value]) => name + '=' + JSON.stringify(value)).join('\n') + '\n';
  const roundTrip = parse(contents);
  if (Object.entries(values).some(([name, value]) => roundTrip[name] !== value)) throw Error();
  fs.writeFileSync(target, contents, { mode: 0o600 });
})().catch(() => {
  console.error('Could not verify the repository token or prepare the isolated operations configuration.');
  process.exitCode = 1;
});
JS
ln -- "$tmp" "$target"
printf '%s\n' 'Saved group review configuration with owner-only permissions.'
