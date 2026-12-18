# Task Record: Lower and center zero-reflow input sheets above the keyboard

- State: complete
- Mode: full
- Started: 2026-12-18
- Branch: `fix/group-rank-top-sheet-alignment`
- Request: Physical iPhone WeChat testing confirmed the zero-reflow input sheet keyboard behavior is stable, but pinning input sheets to the top bar (`align-items: flex-start`) leaves too much dead space above the keyboard and looks too high. Anchor input sheets statically just above the keyboard (`align-items: flex-end` + clamped `--sheet-bottom-offset`) without overflowing short or resized windows.

## Acceptance Boundaries

- Functional:
  - Keep input sheets (`RecommendationSheet`, `ScoreSheet`, `ProxySheet`, `ProfileSheet`) zero-reflow on keyboard open/close while shifting their static vertical anchor from ceiling-pinned (`flex-start`) to keyboard-adjacent centered (`flex-end` with `--sheet-bottom-offset`).
  - Guarantee `top + maxHeight + bottom <= windowHeight` across standard, SE (`667px`), short (`568px`), split-screen (`480px`), and ultra-tiny (`260px`) viewports so headers/Close never clip off-top.
  - Subtract Android resized-window shrink from `--sheet-bottom-offset` so Android resized-window keyboards keep the sheet at the same screen Y without double occlusion or shrinking `maxHeight`.
  - Cap `fixedHeight` top scroll sheets (`RecommendationSheet` Step 1) at `min(topLayout.maxHeight, 360)` so Step 1 and Step 2 share balanced visual height and alignment.
- Verification:
  - `apps/group-rank-miniapp` Vitest suite, TypeScript typecheck, `build:weapp`, `1536 KiB` WeChat package budget check, `git diff --check`, and `pnpm agent:lint`.
- Docs Sync:
  - No API, route, schema, command, or architecture doc changes required.
- Safety:
  - Isolated worktree `/home/cantchat/personal/.worktrees/bo-chaos/group-rank-top-sheet-alignment` branched from `origin/main` (`e96f0d7`). No commit, push, PR, or deploy without explicit user approval.
- Archive:
  - Move to `.agents/tasks/archive/2026-12-18-group-rank-top-sheet-alignment.md` once local verification completes.

## Actions

- Measured exact sheet and keyboard positions from the user's iPhone 15/16 Pro recording (`frame_10` / `frame_38`): Step 2 ended at `~451pt` vs keyboard top `~523pt` (`~72pt` gap), Step 1 ended at `~492pt` vs `~532pt` (`~40pt` gap).
- Updated `topSheetLayout` in `apps/group-rank-miniapp/src/lib/sheet-viewport.ts` to compute a clamped `bottom` offset (capped at `344px` / `44%` of resting height, reduced by Android window shrink, and strictly bounded by `top + maxHeight + bottom <= windowHeight`).
- Updated `BottomSheet` and `profile.scss` to expose `--sheet-bottom-offset`, anchor `.profile-mask-top` with `align-items: flex-end`, cap `fixedHeight` top sheets at `min(maxHeight, 360)`, and flip `sheet-top-in` to a subtle upward fade-in (`translateY(8px)` -> `0`).
- Updated regression tests in `sheet-viewport.test.ts`, `native-styles.test.ts`, and `custom-journey.test.tsx`.

## Decisions and Assumptions

- Kept `reservedKeyboard` cap at `344px` (`~15pt` above the measured `329pt` iOS Pinyin Textarea keyboard on `852pt` iPhones) so cards sit naturally centered when closed and snug above the keyboard when open without clipping standard or slightly taller keyboards.
- Kept `fixedHeight` on Step 1 (capped at `360px`) so filtering search results never shifts the search `<Input>` vertically under `align-items: flex-end`.

## Files Touched

- `apps/group-rank-miniapp/src/lib/sheet-viewport.ts`
- `apps/group-rank-miniapp/src/components/bottom-sheet.tsx`
- `apps/group-rank-miniapp/src/components/profile.scss`
- `apps/group-rank-miniapp/src/lib/sheet-viewport.test.ts`
- `apps/group-rank-miniapp/src/lib/native-styles.test.ts`
- `apps/group-rank-miniapp/src/lib/custom-journey.test.tsx`
- This task record.

## Verification Evidence

- `pnpm exec vitest run apps/group-rank-miniapp/src scripts/group-rank-ui-preview/entry.test.ts`: **26/26 test files, 349/349 tests passed**.
- `pnpm -C apps/group-rank-miniapp typecheck`: passed (exit 0).
- `pnpm -C apps/group-rank-miniapp build:weapp`: passed (exit 0); built package = **51 files, 1,568,696 bytes** (**4,168 bytes below** the `1,572,864`-byte / `1536 KiB` budget).
- `git diff --check` & `pnpm agent:lint`: passed (`agent-lint: ok`).

## Handoff / Archive Notes

- Final state: complete (PR opened against `main`; awaiting physical iPhone WeChat visual check)
- Archive path: `.agents/tasks/archive/2026-12-18-group-rank-top-sheet-alignment.md`
