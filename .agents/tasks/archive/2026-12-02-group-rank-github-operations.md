# Task Record: GitHub operator access for GroupRank review

- State: complete
- Mode: full
- Started: 2026-12-02
- Branch: codex/group-rank-github-operations
- Request: Use GitHub login and synchronize the bo-chaos project contributors for the public review page.

## Acceptance Boundaries

- Eligibility requires a personal GitHub account with both a contribution and current write-level access to sosohime/bo-chaos.
- Eligible users default to viewer, the configured owner is administrator, and local role changes are audited. Revoked accounts lose access and expired membership is never used on a failed refresh.
- Login uses one-time provider state and PKCE, opaque expiring application sessions, and server-side role checks.
- The public HTTPS proxy targets a loopback server. No production configuration changes or credentials were provisioned for this implementation.

## Actions

- Verified the public repository's current contributors and collaborator permissions. sosohime is admin and zhouxw-zeng has write access.
- Added GitHub OAuth and batched repository membership checks, the role page and in-transaction review auditing, migration and runbook.
- Added a dedicated Nginx vhost with login rate limits and OAuth callback access logging disabled.

## Verification Evidence

- Prisma generation and backend build passed. Backend unit and 31 disposable PostgreSQL tests passed.
- Verified the GitHub state replay check, current write-capability intersection, cache expiry under a GitHub error, cross-origin form rejection, route role checks, session invalidation and audit persistence.
- In-app browser opened the public login, passed a simulated GitHub callback, granted a sample contributor reviewer access and displayed the audit event. Stopped the local fixture server.
- Nginx configuration syntax passed against an isolated temporary configuration on the deployment host. The active configuration was not changed.

## Handoff / Archive Notes

- Final state: complete locally. Live OAuth, DNS and deployment are pending owner-provisioned credentials and DNS.
- Archive path: `.agents/tasks/archive/2026-12-02-group-rank-github-operations.md`.
