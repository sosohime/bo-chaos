# Task Record: Harden iOS keyboard state and bottom inset across group-rank sheets and create page

- State: handoff
- Mode: full
- Started: 2026-12-18
- Branch: `fix/group-rank-textarea-keyboard`
- Request: Fix iOS WeChat miniapp `BottomSheet` keyboard stale lift/bottom peek (reproduced in recommendation compose `<Textarea>`, shared across all sheets) and harden the create-board page's `usePageKeyboard` flow against the same stale-height floating risk.

## Acceptance Boundaries

- Functional:
  - Focus owns keyboard activation in `BottomSheet` (covering recommendation, score, proxy, profile, and non-input sheets) so delayed positive `keyboardHeightChange` events arriving after blur/dismissal can never reopen or suspend an unfocused sheet mid-air, while preserving height-before-focus compatibility (500ms TTL provisional cache) and Android single-occlusion resize behavior.
  - Move `--sheet-keyboard-inset` from `.profile-mask` transparent padding onto `.profile-sheet` opaque `#191f26` bottom padding (with `--sheet-height` including `keyboardInset`) so the underlying board never peeks below the CTA button and `.profile-backdrop` is never exposed beneath the sheet's lower tap area.
  - Replace unconditional `revealFocus()` `<ScrollView scrollIntoView>` churn on focus/height/resize with visibility-gated `checkFocusVisibility()` guarded by active `fieldId` and `keyboardEpoch`, scrolling only when the active field is actually clipped by `.profile-sheet-body`.
  - Keep existing native `<Textarea>` props (`adjustPosition={false}`, `fixed`, `holdKeyboard`, `showConfirmBar={false}`, `cursorSpacing={16}`, `disableDefaultPadding`) intact across platforms until real iOS device verification proves any native prop change is necessary.
  - Apply the same focus ownership, 120ms blur fallback, and 500ms provisional height cache to `usePageKeyboard` on `pages/create`, and dismiss/reset the keyboard when switching board kinds or opening the appearance editor so `.create-dock` cannot stay floating without a keyboard.
- Verification:
  - Run `apps/group-rank-miniapp` Vitest suite (including new regression tests), TypeScript typecheck, WeChat miniapp build (`build:weapp`), compiled WXSS inspection, `git diff --check`, and `pnpm agent:lint`.
- Docs Sync:
  - No command, schema, routing, architecture, or OpenSpec product behavior changes required.
- Safety:
  - Isolated worktree based on `origin/main` (`355a703`); no production writes, no auth/CORS/schema changes.
- Archive:
  - Archived to `.agents/tasks/archive/2026-12-18-group-rank-textarea-keyboard.md`.

## Actions

- Analyzed 60fps iPhone WeChat screen recording of production (`355a703`) showing Step 2 `<Textarea>` first-tap focus abort (`00:06.37` → `00:06.40`), sheet drop (`00:06.50`), delayed phantom mid-air lift with no keyboard (`00:06.80`–`00:08.60`), and clean 2nd-tap focus (`00:08.70`).
- Created isolated worktree on branch `fix/group-rank-textarea-keyboard` from `origin/main` (`355a703`).
- Ran read-only Codex audit of `BottomSheet` keyboard state machine, `profile.scss`, and existing test contracts before editing.
- Updated `apps/group-rank-miniapp/src/components/profile.scss` and `apps/group-rank-miniapp/src/components/bottom-sheet.tsx` with opaque sheet keyboard inset, focus-owned keyboard state with provisional height cache, and epoch-guarded visibility-gated focus scrolling.
- Added regression tests in `apps/group-rank-miniapp/src/lib/native-styles.test.ts` and `apps/group-rank-miniapp/src/lib/custom-journey.test.tsx`.
- Ran Round 1 `/codex-review` (`01a28815-e24b-7bf1-a434-3fe4c3591c15`), which flagged 1 P1 (late global zero-height clearing new zero-height focus), 2 P2s (dropping incoming different-field heights during blur grace; released field overwriting single pending-height slot), and 1 P3 (machine-specific worktree path in this record). Fixed all 4 items and added targeted regression tests.
- Audited all remaining inputs across `apps/group-rank-miniapp` and `apps/miniapp-taro`; hardened `apps/group-rank-miniapp/src/lib/use-page-keyboard.ts` and `apps/group-rank-miniapp/src/pages/create/index.tsx` with focus ownership, blur fallback, keyed `unit`/`description` inputs, and keyboard dismissal on board-kind toggle / appearance-editor open, plus targeted regression tests.
- Verified Vitest, TypeScript typecheck, `build:weapp`, compiled WXSS output, `git diff --check`, and `pnpm agent:lint`.

## Iteration Log

- N/A (Mode: full)

## Deferred Verification

- Real iPhone WeChat preview/dev verification deferred per user request (Windows host does not currently have WeChat DevTools installed). Remaining iOS uncertainty: if moving the sheet surface upward at all still triggers native `UITextView` blur on first tap, further device-backed adjustment would be needed.

## Decisions and Assumptions

- Base fix on latest `origin/main` (`355a703`) rather than stale local `fix/group-rank-recommendation-sheet`.
- Keep `features/notebook-reader/index.tsx`'s existing `hideKeyboard()` on model selection rather than adding a duplicate hide in `releaseField`.
- Prefer inclusive `--sheet-height = visibleSheetHeight + keyboardInset` with `.profile-sheet { box-sizing: border-box; padding: 0 0 var(--sheet-keyboard-inset, 0px); }` to keep the usable body height and `native-styles.test.ts` contracts intact while covering the entire keyboard area in `#191f26`.
- Keep `use-page-keyboard.ts` self-contained rather than refactoring `bottom-sheet.tsx` into a shared hook so already-reviewed `BottomSheet` code stays surgical.

## Files Touched

- `apps/group-rank-miniapp/src/components/bottom-sheet.tsx`
- `apps/group-rank-miniapp/src/components/profile.scss`
- `apps/group-rank-miniapp/src/lib/use-page-keyboard.ts`
- `apps/group-rank-miniapp/src/pages/create/index.tsx`
- `apps/group-rank-miniapp/src/lib/custom-journey.test.tsx`
- `apps/group-rank-miniapp/src/lib/native-styles.test.ts`
- `.agents/tasks/archive/2026-12-18-group-rank-textarea-keyboard.md`

## Verification Evidence

- `pnpm exec vitest run apps/group-rank-miniapp/src scripts/group-rank-ui-preview/entry.test.ts`: 26 test files, 358/358 tests passed.
- `pnpm -C apps/group-rank-miniapp typecheck`: exited 0.
- `pnpm -C apps/group-rank-miniapp build:weapp`: exited 0; verified compiled `.profile-mask` has no `padding-bottom` and `.profile-sheet` carries `background:#191f26;...height:var(--sheet-height);...padding:0 0 var(--sheet-keyboard-inset,0)`.
- `git diff --check`: clean.
- `pnpm agent:lint`: verified after archiving task record.

## Handoff / Archive Notes

- Final state: handoff
- Archive path: `.agents/tasks/archive/2026-12-18-group-rank-textarea-keyboard.md`
