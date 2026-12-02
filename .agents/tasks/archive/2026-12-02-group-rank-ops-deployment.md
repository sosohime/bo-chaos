# Task Record: Deploy the public GroupRank review service

- State: handoff
- Mode: full
- Started: 2026-12-02
- Branch: codex/group-rank-github-operations
- Request: Deploy the review page with public HTTPS and GitHub operator access.

## Acceptance Boundaries

- Back up and rehearse the two isolated GroupRank migrations before switching production.
- Verify the public review hostname with a renewable certificate and a GitHub-gated page. Verify unauthenticated requests cannot read or mutate the queue.
- Keep the review process on loopback and maintain a rollback path for the existing group API.

## Actions

- Confirmed current group release, HTTPS services and the lack of review credentials or DNS records.
- Prepared the independent PM2 process declaration.

- Verified frozen-lockfile install and repository-wide validation.
- Staged Linux runtime release `20261202-review-ops-d2bbe713dfd2`; the transfer digests matched.
- Restored the production backup to a temporary PostgreSQL cluster with the normal application role. Both migrations and guest-access/invalid-login checks passed. Retained a private production dump.
- Applied both migrations to the dedicated group database, as its owner. Switched the production group API and verified readiness, templates, missing credentials and unrelated process IDs.
- Installed a terminal-only credential configuration helper. GitHub and DNSPod both present sign-in pages. The production operator configuration, service and DNS record are pending.

## Verification Evidence

- `pnpm run verify` passed, including 142 backend cases.
- Group API public health and templates returned 200, private directory returned 401 and public GroupRank operators path returned 404. One pending report remains.
- Migrated tables owned by the existing group database role. Candidate review login rendered with test settings in the isolated database; unauthenticated writes and forged callbacks returned 401.

## Handoff / Archive Notes

- Final state: group API deployed. Public operations page pending GitHub OAuth and DNSPod authentication.
- Backup: `/usr/soso/group-rank/backups/20261202-review-ops.CeasS4`.
- Archive path: `.agents/tasks/archive/2026-12-02-group-rank-ops-deployment.md`.
