# Task Record: Group notebook 1.0.7 development release

- State: complete
- Mode: full
- Started: 2026-11-25
- Branch: codex/group-rank-member-proxy-cover
- Request: Deploy the new independent backend and upload the WeChat development version.

## Acceptance Boundaries

- Use the verified source commit for member proxy, cover picker, and required update restart.
- Rehearse the additive migration on an isolated database and verify same-group permissions and recorder attribution over HTTP.
- Switch only the group notebook service and keep existing data.
- Compile and upload a regular WeChat development build.

## Verification Evidence

- Source commit 446de1c. Fresh Taro build matches the previously validated 54-file manifest. Official WXML compilation passed.
- PostgreSQL backup restored on the deployment host. The candidate returned 503 before the recorder migration. Real HTTP requests with synthetic group identities verified recording, retry, cross-group isolation, per-recorder edit/delete permissions, and direct claim provenance.
- Applied the migration to the independent notebook database. The current link and PM2 process agree. Other PM2 process IDs were unchanged.
- Public health ready, templates 200, unauthorized proxy submit 401, main site 200.
- WeChat Developer Tools confirmed upload of development version 1.0.7. A package archive and deployment output are retained with the release evidence.
- The WeChat production update flow has not been exercised on a device.

## Handoff / Archive Notes

- Final state: complete
- Archive path: `.agents/tasks/archive/2026-11-25-group-rank-107-release.md`
