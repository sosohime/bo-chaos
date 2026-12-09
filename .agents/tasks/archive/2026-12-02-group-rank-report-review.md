# Task Record: Group notebook report review

- State: complete
- Mode: full
- Started: 2026-12-02
- Branch: codex/group-rank-report-review
- Request: Build an operations page to process GroupRank reports.

## Acceptance Boundaries

- Operators can see pending and processed reports, keep a board, hide it, and restore it.
- Hide and restore use the same board lock as scores and reports. Hiding preserves entries and removes the board from public group reads.
- Review is a separate process on an owner-only Unix socket. The public API and existing WeChat access controls stay in place.
- Verify browser rendering and socket request guards, a disposable database migration, and review state transitions.

## Actions

- Chose a private operations route reached through the existing SSH access boundary.

- Added report decisions, timestamps, and reversible group board visibility. A stale restore from an earlier hide cannot restore a newer hide.
- Built an SSR queue with status, pagination, and keep, hide, and restore controls.
- Created an owner-only Unix socket entry and documented the SSH tunnel. The public Nest module does not expose the review server.

## Verification Evidence

- Prisma client generation and Nest build passed.
- 140 backend unit tests and 30 disposable PostgreSQL tests passed.
- The in-app browser verified keep, hide, restore, keyboard confirmation, and queue counts using synthetic data on the compiled service. Default 677px and narrow 390px had no horizontal overflow.
- Unix socket reported owner-only permissions. HTTP checks reject foreign Host/Origin and invalid forms. Browser console showed no errors.
- Stopped the preview and its isolated database after verification.

## Handoff / Archive Notes

- Final state: complete locally. The GroupRank migration and private review process have not been deployed.
- Archive path: `.agents/tasks/archive/2026-12-02-group-rank-report-review.md`.
