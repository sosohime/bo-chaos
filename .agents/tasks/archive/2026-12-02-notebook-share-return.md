# Task Record: Reopen a forwarded notebook board

- State: complete
- Mode: full
- Started: 2026-12-02
- Branch: codex/group-rank-share-return
- Request: Reopen forwarded board cards in the destination group after that group creates a copy, and inspect HTTPS options for new subdomains.

## Acceptance Boundaries

- Ordinary cards open a corresponding board from the verified destination directory. Personal result cards retain source-group behavior.
- Forwarded cards offer creation only on explicit user action. No original scores are fetched or copied.
- Exercise frontend entry flows, the group database migration and round trips, and the local WeChat build.
- Server inspection is read-only. Production release and DNS changes are outside this task.

## Actions

- Isolated the change from the active worktree and based it on the existing notebook fixes.
- Added optional source tracking to forwards and reused saved rule drafts to locate older custom copies.
- Checked the active Nginx and Certbot timer and inspected publicly served certificates and authoritative DNS.

## Decisions and Assumptions

- Historic official boards lack a reliable source association. Offer local same-rule choices by name and page instead of automatically selecting a board.
- Copy selection and all record reads use the verified current group directory.

## Files Touched

- Group notebook home, route resolution, client API, and rendered journey tests.
- GroupRank controller, service, readiness check, Prisma model and migration, and database tests.
- Shared board DTO, accepted GroupRank spec, and data model documentation.

## Verification Evidence

- 340 group notebook Vitest cases and miniapp typecheck passed.
- 139 backend unit tests and 29 disposable PostgreSQL integration tests passed. Nest build passed.
- Production-target Taro build and official WXML validation passed. The candidate is 1,571,766 bytes across 54 files.
- Live read-only inspection confirmed the active Certbot timer and Nginx webroot challenge. Public TLS for the apex and www serves the expected Let’s Encrypt certificate until 2027-01-28 02:26 UTC.

## Handoff / Archive Notes

- Final state: complete locally. Production rollout and real-device verification are pending. Apply the additive group-rank migration before deploying the updated service and releasing the miniapp.
- Archive path: `.agents/tasks/archive/2026-12-02-notebook-share-return.md`.
