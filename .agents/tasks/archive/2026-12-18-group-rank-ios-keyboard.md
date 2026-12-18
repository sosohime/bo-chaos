# Task Record: Fix iOS WeChat early keyboard lift lag and textarea auto-dismiss in group-rank

- State: done
- Mode: full
- Started: 2026-12-18
- Branch: `fix/group-rank-ios-keyboard`
- Request: Fix real iOS WeChat regression on `origin/main` (`8750824`) where Step 1 `<SheetInput>` stays buried behind the rising keyboard for ~350–400ms until delayed `onFocus` fires, and Step 2 `<SheetTextarea>` never lifts at all and automatically drops the keyboard at ~400ms.

## Acceptance Boundaries

- Functional:
  - Register short-lived provisional touch ownership (`onTouchStart` / `onTouchCancel` on the wrapping `<View>` where Taro binds `bindtouchstart`/`bindtouchcancel`, plus `onClick` on `<Input>`/`<Textarea>`) in both `BottomSheet` (`SheetInput` / `SheetTextarea`) and `usePageKeyboard` (`pages/create`) via shared `keyboard-owner.ts`, so early positive `keyboardHeightChange` events arriving before iOS's delayed `onFocus` lift the sheet/dock immediately without waiting ~350–400ms.
  - Keep confirmed focus ownership separate from provisional touch intent so provisional lifts never trigger `<ScrollView scrollIntoView>` (`checkFocusVisibility` / `revealFocus`), and unconfirmed provisional lifts roll back cleanly on timeout (`1000ms`), `blur`, `release`, `dismiss`, `reset`, or keyboard close (`height: 0`).
  - Confirm ownership on `onFocus` (preserving `8750824` rapid field-switch protections) and on `onInput` if a host delivers input without `onFocus`, without disturbing `awaitingHeight` on subsequent keystrokes.
  - Preserve focus ownership across matching field-level `height: 0` while `awaitingHeight` is true, and across delayed global `height: 0` while a newly tapped provisional field has not yet reported its own positive height.
  - Keep post-blur / post-dismissal stale positive `keyboardHeightChange` blocked from floating an unfocused sheet/dock mid-air, keep native `<Textarea>` attributes and `.profile-sheet` CSS unchanged, and stay under the `1536 KiB` (`1,572,864` bytes) WeChat package budget.
- Verification:
  - Full `apps/group-rank-miniapp` Vitest suite (with new regression tests), TypeScript typecheck, `build:weapp`, `1536 KiB` package size budget check, `git diff --check`, and `pnpm agent:lint`.
- Docs Sync:
  - No command, schema, routing, architecture, or OpenSpec behavior changes required.
- Safety:
  - Isolated worktree on branch `fix/group-rank-ios-keyboard` based on `origin/main` (`8750824`). No production writes, commits, pushes, or PR actions taken.

## Actions

- Inspected real iPhone WeChat screen recordings (`16:43` and `17:07`) frame-by-frame against `origin/main` (`8750824`) and pre-PR36 (`355a703`), proving iOS fires `onKeyboardHeightChange` early while `onFocus` arrives ~350–400ms later (burying `<SheetInput>` for ~350–400ms and leaving `<SheetTextarea>` unlifted until it auto-blurs at ~400ms).
- Ran read-only Codex blind-spot probe (`task-mxsru8xc-tr009y`) confirming the provisional touch-intent design and identifying the secondary field-level `height: 0` while `awaitingHeight` vulnerability.
- Verified compiled Taro `base.wxml` templates: `<view>` binds `bindtouchstart`/`bindtouchcancel`/`bindtap`, while `<input>`/`<textarea>` only bind `bindtap`, so touch listeners sit on the wrapping `<View>` with `onClick` backup on the input/textarea.
- Extracted shared `apps/group-rank-miniapp/src/lib/keyboard-owner.ts` (using closure locals and avoiding ES5 optional-chaining/rest-spread bloat) to deduplicate `BottomSheet` and `usePageKeyboard` and stay within the strict `1536 KiB` WeChat package budget.
- Wired `BottomSheet` (`SheetInput`/`SheetTextarea`), `usePageKeyboard`, and `pages/create/index.tsx`, and added regression tests in `custom-journey.test.tsx`.
- Ran independent Codex Review Round 1 (`01a2887f-a265-7ab1-ae46-a17f56781987`) and fixed all 9 findings (2 P1, 6 P2, 1 P3): guarded global height during blur grace, made repeated `reportIntent` idempotent without cancelling the rollback timer, unified the single expiry deadline (`intentAt + INTENT_TTL`), isolated sibling field-level heights while another field remains focused, gated `confirmInput` on active intent and preserved confirmed height across delayed zero-height `onFocus`, protected confirmed focus when an unfocused sibling unmounts, preserved provisional rollback when `Taro.hideKeyboard()` fails, removed personal path from this record, and added regression tests for each case.
- Ran independent Codex Review Round 2 (`01a2888e-f956-7771-9a13-6dc8b2a1c04d`): 0 P0/P1 blockers; 5 P2 multi-event concurrency edge cases deferred with user approval to avoid adding state-machine complexity and breaking the tight `1536 KiB` package budget prior to physical iPhone WeChat verification.

## Decisions and Assumptions

- Use a `1000ms` provisional confirmation TTL to give comfortable margin over the ~350–400ms iOS keyboard rise animation while still rolling back unconfirmed lifts cleanly.
- Keep native `<Textarea>` attributes (`fixed`, `holdKeyboard`, `adjustPosition={false}`, `showConfirmBar={false}`, `disableDefaultPadding`) unchanged in this pass; if real-device retest still shows `<Textarea>` auto-blurring even after immediate lift, isolate `fixed` inside `<ScrollView>` next.

## Files Touched

- `apps/group-rank-miniapp/src/lib/keyboard-owner.ts` (new shared keyboard ownership state machine)
- `apps/group-rank-miniapp/src/components/bottom-sheet.tsx`
- `apps/group-rank-miniapp/src/lib/use-page-keyboard.ts`
- `apps/group-rank-miniapp/src/pages/create/index.tsx`
- `apps/group-rank-miniapp/src/lib/custom-journey.test.tsx`
- This task record.

## Verification Evidence

- `pnpm exec vitest run apps/group-rank-miniapp/src scripts/group-rank-ui-preview/entry.test.ts`: **26/26 files, 366/366 tests passed**.
- `pnpm -C apps/group-rank-miniapp typecheck`: passed (exit 0).
- `pnpm -C apps/group-rank-miniapp build:weapp`: passed (exit 0); built package = **51 files, 1,572,721 bytes** (**143 bytes below** the `1,572,864`-byte / `1536 KiB` budget in `validate-candidate.py`).
- `git diff --check`: clean.
- `pnpm agent:lint`: `agent-lint: ok`.

## Handoff / Archive Notes

- Final state: done (2 rounds of independent Codex review completed with 0 P0/P1 blockers; opening PR for physical iPhone WeChat verification)
- Note: Unit tests simulate WeChat touch/focus/keyboard notification order; physical iPhone WeChat testing is required to confirm `<SheetTextarea>` stays focused once the sheet lifts immediately.
- Archive path: `.agents/tasks/archive/2026-12-18-group-rank-ios-keyboard.md`
