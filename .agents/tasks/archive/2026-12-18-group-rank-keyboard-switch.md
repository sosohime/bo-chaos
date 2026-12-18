# Task Record: Keep focus across keyboard switches in group ranking

- State: complete
- Mode: full
- Started: 2026-12-18
- Branch: codex/group-rank-keyboard-dec18
- Request: Fix the rapid input switch regression found in #36 and push directly to main.

## Acceptance Boundaries

- Functional: After switching fields, a delayed global keyboard close must not prevent the new keyboard from lifting the proxy sheet or create dock. A real close still clears the inset.
- Verification: Reproduce on c9ebd88, run client tests and typecheck, build the WeChat package, check size and WXML, verify and run agent lint.
- Docs Sync: No API, route, schema or workflow changes.
- Safety: Only the requested direct fast-forward push to main. Use [skip ci] to avoid the unrelated website deployment. Preserve the original working directory.
- Archive: Archive after local acceptance and verify the remote SHA after push.

## Actions

- Started from the merged PR on origin/main (c9ebd88) in an isolated worktree.
- Reproduced the regression on the proxy form and create page with two tests before changing production code.
- Tracked whether the new input is waiting for a height. A global close now clears the borrowed height while preserving that input until its first reported height. The sheet also cancels stale scrolling and measurements.
- Confirmed that a subsequent close blocks delayed positive heights after the new field has reported a height.

## Decisions and Assumptions

- An inherited keyboard height keeps the layout stable while switching inputs but does not confirm a height for the newly focused field.

## Files Touched

- apps/group-rank-miniapp/src/components/bottom-sheet.tsx
- apps/group-rank-miniapp/src/lib/use-page-keyboard.ts
- apps/group-rank-miniapp/src/lib/custom-journey.test.tsx
- This task record.

## Verification Evidence

- `pnpm install --frozen-lockfile` and `pnpm run verify` passed.
- Focused tests failed on the baseline (0px instead of 340px) and passed after the fix.
- `pnpm exec vitest run apps/group-rank-miniapp/src scripts/group-rank-ui-preview/entry.test.ts` passed all 360 cases across 26 files.
- `pnpm -C apps/group-rank-miniapp typecheck` and `pnpm -C apps/group-rank-miniapp build:weapp` passed. The build used the documented group ranking URL and reported CSS and asset warnings.
- The staged package passed `validate-candidate.py` including official wcc and size checks. It contained 51 files totaling 1,572,621 bytes, 243 bytes below the project limit. No promotion or upload.
- `git diff --check` and `pnpm agent:lint` are the final local commit gates.

## Handoff / Archive Notes

- Final state: complete
- Regression tests simulate WeChat keyboard notifications. No physical device acceptance or WeChat release.
- Archive path: `.agents/tasks/archive/2026-12-18-group-rank-keyboard-switch.md`
