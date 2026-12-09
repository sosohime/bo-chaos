# Task Record: Notebook release readiness

- State: handoff
- Mode: full
- Started: 2026-12-09
- Branch: codex/notebook-release-dec09
- Request: Check the latest main and determine whether the notebook can be packaged and released.

## Acceptance Boundaries

- Functional: preserve the earlier development release behavior while evaluating the recommendation flow from main.
- Verification: inspect both revisions, build with the production API, run app and backend checks, and inspect the deployed backend.
- Docs Sync: record verification and remaining release gates here.
- Safety: production and the WeChat version list are read-only for this assessment.
- Archive: retain the local integration branch and verification record.

## Actions

- Fetched main at 1637c32 (PR #35). Compared it to the earlier 1.0.9 app source (1cc6652) and the deployed backend (d2bbe71).
- Merged 843cd27 into main in a separate worktree at 039a5f3. The backend and migration files match the deployed revision.
- Built and staged the production-target app under /tmp/bo-notebook-dec09-candidate.1qOWUj.

## Deferred Verification

- The second build passes the strict package validator after recompressing the three preset JPEG backgrounds at their original dimensions.
- On WeChat devices, verify recommendation input, field switches, save/close, and the shared score/proxy sheets. No Android device was connected and the DevTools CLI service port was off during this check.
- Confirm the official and development channels and complete any upload or review after candidate signoff.

## Decisions and Assumptions

- Treat this as a release readiness assessment for 博哥的小本儿.
- A package from main alone would omit previously delivered cross-group copying, update return and score-edit behavior.
- Keep the package size limit and runtime assets as configured.

## Files Touched

- This record in the isolated worktree. No additional source edits were made after the local merge.

## Verification Evidence

- Frozen install, typecheck, all 352 miniapp/preview tests, 142 backend tests, 31 disposable PostgreSQL integration tests, backend build, Taro build and git diff check passed.
- Candidate includes the production AppID and HTTPS API and no QA flags. Official WXML compiler passed.
- Full candidate validator stopped at its strict 1,572,864-byte limit. The stage is 1,576,721 bytes across 51 files, 3,857 bytes above the boundary.
- The public API returned health ready, templates and 401 for unauthenticated current-group access. SSH confirmed the deployed group-rank revision.

## Handoff / Archive Notes

- Second build: 1,569,121 bytes across 51 files. Production assets, AppID, API, source parity, QA exclusion and official WXML compilation passed. Manifest SHA-256: `32d1faa8277c789154974da279da133b469a81fce464b54e61494c1d86aa2480`.
- Final state: package validated. Track native verification and platform release separately.
- Archive path: `.agents/tasks/archive/2026-12-09-notebook-release-readiness.md`
