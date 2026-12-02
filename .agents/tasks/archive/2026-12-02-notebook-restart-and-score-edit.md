# Task Record: Notebook update recovery and lower score edits

- State: complete
- Mode: full
- Started: 2026-12-02
- Branch: codex/group-rank-share-return
- Request: Recover the group after a mandatory WeChat update and support editing scores downward.

## Acceptance Boundaries

- A successful mandatory restart can restore the viewed board after fresh proof of the group. An unavailable group proof produces a usable return path.
- Normal launches and unrelated groups never read a saved board ID as permission.
- The same personal or pending proxy entry can be edited to a lower valid value, including zero where allowed. Multiple-record maximum boards keep their ranking rule.
- Verify the rendered journeys, disposable database, typecheck and native package.

## Actions

- Added an expiring one-time board locator with guarded recovery after a mandatory restart. A short retry covers temporarily unavailable group proof during a marked restart.
- Added clear controls in both personal and proxy edits, plus maximum-rule feedback.
- Confirmed the backend already supports decreases and added assertions for a decrease to zero and a higher remaining record.

## Decisions and Assumptions

- The update marker contains route hints only. A lost WeChat group context requires returning through the original group.
- Removed three unused copy entries from the package to keep the release size below the internal budget. The source assets remain available.

## Verification Evidence

- 346 group notebook Vitest cases and miniapp typecheck passed.
- 139 backend unit tests, 29 disposable PostgreSQL tests, and Nest build passed.
- Production-target Taro and the official WXML compiler passed. The development candidate contains 51 files and 1,572,024 bytes.
- DevTools rendered the welcome page and confirmed upload as WeChat development version 1.0.9 for app `wxe185bc2feabae6a8`.

## Handoff / Archive Notes

- Final state: development upload complete. A real release-to-release restart on a phone remains pending.
- Archive path: `.agents/tasks/archive/2026-12-02-notebook-restart-and-score-edit.md`.
