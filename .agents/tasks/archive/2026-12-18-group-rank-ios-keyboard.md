# Task Record: Rebuild group-rank input sheets as zero-reflow top modals

- State: done
- Mode: full
- Started: 2026-12-18
- Branch: `refactor/group-rank-top-input-sheets`
- Request: Real iPhone WeChat testing showed that lifting/reflowing bottom-anchored `<RootPortal>` sheets on keyboard open kills native `<Textarea>` focus and introduces janky animation gaps and mid-air floating. Rebuild input-sheet keyboard handling from scratch using top-safe zero-reflow placement (Option 2) and delete the complex keyboard state machine.

## Acceptance Boundaries

- Functional:
  - Delete `keyboard-owner.ts` and all sheet-level keyboard listeners, `.profile-keyboard-open` layout mutations, `--sheet-keyboard-inset` padding jumps, `focusAnchor` / `checkFocusVisibility` scroll-into-view hacks, and `<Textarea fixed>` / `holdKeyboard` traps.
  - Anchor all input-bearing sheets (`RecommendationSheet` Step 1 & Step 2, `ScoreSheet`, `ProxySheet`, `ProfileSheet`) in the upper safe zone (`placement="top"` below the WeChat capsule and bounded above the keyboard via `topSheetLayout`), keeping display-only sheets (`RecommendersSheet`, history, manage/share/rules/appearance) bottom-anchored.
  - Render short static forms (`RecommendationSheet` Step 2, `ScoreSheet`, `ProfileSheet`) without `<ScrollView>` (`scrollable={false}`), and keep Step 1's search `<SheetInput>` in `header` outside `<ScrollView>` with `fixedHeight` so neither `<SheetInput>` nor `<SheetTextarea>` in `RecommendationSheet` sits inside `<ScrollView>` or reflows during typing/focus.
  - Keep `use-page-keyboard.ts` lightweight and self-contained for `pages/create`'s fixed bottom save dock (preserving Android resized-window single-occlusion math and existing Create page behaviors).
  - Dismiss native keyboard cleanly on top-sheet backdrop tap and unmount.
- Verification:
  - Full `apps/group-rank-miniapp` Vitest suite, TypeScript typecheck, `build:weapp`, `1536 KiB` WeChat package budget check, `git diff --check`, and `pnpm agent:lint`.
- Docs Sync:
  - No command, schema, routing, or architecture doc changes required.
- Safety:
  - Isolated worktree on branch `fix/group-rank-ios-keyboard` based on `origin/main` (`8750824`). No production deploys or merges performed without explicit approval.

## Actions

- Compared frame-by-frame iPhone WeChat screen recordings (`16:43` on `8750824` vs `19:01` on `d733bc8`), proving that mutating `.profile-sheet` / `<ScrollView>` layout during focus immediately killed iOS native `<Textarea>` focus, whereas tapping `<Textarea>` in an already-stationary sheet above the keyboard kept focus smoothly.
- Deleted `apps/group-rank-miniapp/src/lib/keyboard-owner.ts` and rebuilt `BottomSheet`, `SheetInput`, `SheetTextarea`, and `sheet-viewport.ts` (`topSheetLayout`) around static top-safe placement with zero keyboard-time reflow.
- Removed `.profile-keyboard-open` compact-layout overrides from `profile.scss`, `board-ranking.scss`, and `pages/board/index.scss`.
- Wired `RecommendationSheet` (Step 1 search moved to `header` with `fixedHeight`, Step 2 `scrollable={false}`), `ScoreSheet` (`scrollable={false}`), `ProfileSheet` (`scrollable={false}`), and `ProxySheet` to `placement="top"`.
- Replaced `use-page-keyboard.ts` with a lightweight Create-page-only hook and removed touch-intent plumbing from `pages/create/index.tsx`.
- Replaced obsolete sheet keyboard state-machine tests with zero-reflow top-sheet and layout tests in `sheet-viewport.test.ts`, `native-styles.test.ts`, and `custom-journey.test.tsx`.
- Ran independent Codex Review Round 1 (`01a288e9-318f-7952-a971-9d18c13c9f08`) and fixed all 5 findings (2 P1, 3 P2): wrapped non-scrollable top-sheet bodies in `.profile-sheet-static-body` (`flex: 0 1 auto; min-height: 0; overflow-y: auto`) with compact top-sheet spacing so footer buttons are never clipped on short screens; tightened `topSheetLayout` on short phones; cached field-level pre-focus heights and released `focused` immediately on `onBlur` with `blurGrace` in `use-page-keyboard.ts`; restored `fixed` on `SheetTextarea` (outside `<ScrollView>`) to match its `position: fixed` `.profile-mask` ancestor; added regression tests for all 5 fixes.
- Ran independent Codex Review Round 2 (`01a288f1-de1b-7cb1-9957-71ce1b658858`) and applied the user-approved final patch (post-Round-2 local verification only, no Round 3 review): restored proportional keyboard reservation (`min(360, round(windowHeight * 0.44))` with `maxHeight >= 280`) so `320×568` retains `292px` (~120px+ body height for score edit and recommendation results), and fixed the two Create-page `use-page-keyboard.ts` edge cases (preserving sibling heights across the 120ms blur timer and invalidating pre-focus cached field heights on `height: 0`), accepting the Option 2 tradeoff that unusually tall third-party keyboards on `667px` screens require dismissing the keyboard before tapping Submit.

## Decisions and Assumptions

- Keep `adjustPosition={false}` on `SheetInput` and `SheetTextarea` so iOS WeChat leaves the top-anchored sheet stationary while the keyboard slides in below it.
- Keep `placement="bottom"` for display-only sheets so non-input sheet visuals stay unchanged.
- Preserve resting window height across `onWindowResize` shrink events so Android resized-window keyboards do not shrink top-anchored sheets.

## Files Touched

- `apps/group-rank-miniapp/src/lib/keyboard-owner.ts` (deleted)
- `apps/group-rank-miniapp/src/lib/sheet-viewport.ts`
- `apps/group-rank-miniapp/src/lib/sheet-viewport.test.ts`
- `apps/group-rank-miniapp/src/lib/use-page-keyboard.ts`
- `apps/group-rank-miniapp/src/components/bottom-sheet.tsx`
- `apps/group-rank-miniapp/src/components/profile.scss`
- `apps/group-rank-miniapp/src/components/board-ranking.scss`
- `apps/group-rank-miniapp/src/pages/board/index.scss`
- `apps/group-rank-miniapp/src/components/recommendation-ranking.tsx`
- `apps/group-rank-miniapp/src/components/proxy-sheet.tsx`
- `apps/group-rank-miniapp/src/components/profile-sheet.tsx`
- `apps/group-rank-miniapp/src/features/notebook-reader/index.tsx`
- `apps/group-rank-miniapp/src/pages/create/index.tsx`
- `apps/group-rank-miniapp/src/lib/native-styles.test.ts`
- `apps/group-rank-miniapp/src/lib/custom-journey.test.tsx`
- This task record.

## Verification Evidence

- `pnpm exec vitest run apps/group-rank-miniapp/src scripts/group-rank-ui-preview/entry.test.ts`: **26/26 files, 349/349 tests passed**.
- `pnpm -C apps/group-rank-miniapp typecheck`: passed (exit 0).
- `pnpm -C apps/group-rank-miniapp build:weapp`: passed (exit 0); built package = **51 files, 1,568,407 bytes** (**4,457 bytes below** the `1,572,864`-byte / `1536 KiB` budget).
- `git diff --check`: clean.
- `pnpm agent:lint`: `agent-lint: ok`.

## Handoff / Archive Notes

- Final state: done (ready to open new PR against `main` for physical iPhone WeChat verification)
- Note: Physical iPhone WeChat retest is required to confirm real-device visual spacing and keyboard feel across Step 1 search, Step 2 textarea, score, proxy, and profile sheets.
- Archive path: `.agents/tasks/archive/2026-12-18-group-rank-ios-keyboard.md`
