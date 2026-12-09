# Task Record: Fix BottomSheet keyboard layout and two-step RecommendationSheet

- State: complete
- Mode: full
- Started: 2026-12-09
- Branch: `fix/group-rank-recommendation-sheet`
- Request: Optimize the group-rank recommendation bottom sheet UI and fix iOS keyboard/dismissal layout bugs.

## Acceptance Boundaries

- Functional:
  - Keep `.profile-mask` and `.profile-backdrop` full-screen so background page never leaks beneath the sheet when keyboard opens or closes; lift `.profile-sheet` using `--sheet-keyboard-inset`.
  - Disable WeChat default `Textarea` confirm bar (`showConfirmBar={false}`) in `SheetTextarea`.
  - Add debounced `onBlur` fallback in `BottomSheet` so missed `keyboardHeight: 0` events on iOS always return the sheet to its resting bottom position without flickering during field-to-field focus switches.
  - Tapping `.profile-backdrop` while keyboard is open dismisses the keyboard and resets keyboard state.
  - Switch `RecommendationSheet` to a two-step flow: selecting/adding a model or editing a note enters a clean compose view (hiding tabs, search input, and option rows), showing a single selected-model summary card with reselect/back action, note textarea with `len/120` counter, and primary CTA button in `BottomSheet`'s `footer` slot.
  - Improve search box styling in `RecommendationSheet` (rounded bordered input + clear button) to match the form language.
- Verification:
  - Run `apps/group-rank-miniapp` Vitest suite, TypeScript typecheck, WeChat miniapp build (`build:weapp`), and `pnpm agent:lint`.
- Docs Sync:
  - Updated `openspec/specs/group-ranking/spec.md` description of the recommendation compose step.
- Safety:
  - No production writes, no auth/CORS/schema changes.
- Archive:
  - Archived to `.agents/tasks/archive/2026-12-09-recommendation-sheet-keyboard-polish.md`.

## Actions

- Diagnosed root causes from user screenshots and source files (`bottom-sheet.tsx`, `profile.scss`, `recommendation-ranking.tsx`, `board-ranking.scss`).
- Aligned with user on 3 choices: BottomSheet keyboard/backdrop fixes, two-step RecommendationSheet (Plan A), and backdrop tap dismissing open keyboard.
- Updated `BottomSheet` and `profile.scss` to keep mask/backdrop full-screen, lift the sheet with `--sheet-keyboard-inset`, disable `Textarea` default confirm bar (`showConfirmBar={false}`), add 120ms `onBlur` fallback reset, and dismiss open keyboard on backdrop tap.
- Refactored `RecommendationSheet` and `board-ranking.scss` into a two-step flow with selected-model summary card (`重选` / `返回`), `len/120` counter, rounded search bar with clear button, and fixed footer CTA.
- Synced `openspec/specs/group-ranking/spec.md` and updated/added Vitest coverage in `custom-journey.test.tsx`.
- Addressed all 5 Codex review findings: separated explicit focus from height notifications so duplicate positive heights do not cancel the blur fallback timer, released focused keyboard ownership when sheet fields unmount across step transitions, kept backdrop keyboard dismissal retryable when `Taro.hideKeyboard` rejects, aligned recommendation note counting and 120-character enforcement with normalized Unicode code points (`maxlength={-1}`), and restored the 44px touch target on `.recommendation-search-clear`.

## Iteration Log

- N/A (Mode: full)

## Deferred Verification

- Owner PR review, merge (with `[skip ci]` to avoid unrelated Astro upload), and subsequent WeChat miniapp release handled by owner.

## Decisions and Assumptions

- Keep `.profile-mask` full-screen (`top: 0; right: 0; bottom: 0; left: 0`) and apply `padding-bottom: var(--sheet-keyboard-inset, 0)` so `.profile-backdrop` (`position: absolute; inset: 0`) always covers 100% of the viewport even when the keyboard lifts the sheet.
- Use a 120ms `onBlur` fallback timer keyed by `focusedField` so field-to-field focus switches do not flicker while missed iOS `keyboardHeight: 0` events reliably restore the sheet.

## Files Touched

- `apps/group-rank-miniapp/src/components/bottom-sheet.tsx`
- `apps/group-rank-miniapp/src/components/profile.scss`
- `apps/group-rank-miniapp/src/components/recommendation-ranking.tsx`
- `apps/group-rank-miniapp/src/components/board-ranking.scss`
- `apps/group-rank-miniapp/src/lib/custom-journey.test.tsx`
- `openspec/specs/group-ranking/spec.md`

## Verification Evidence

- `pnpm exec vitest run apps/group-rank-miniapp/src scripts/group-rank-ui-preview/entry.test.ts`: 25 test files, 334/334 tests passed.
- `pnpm -C apps/group-rank-miniapp typecheck`: exited 0.
- `pnpm -C apps/group-rank-miniapp build:weapp`: exited 0; verified compiled `.profile-mask`, `.recommendation-selected-card`, and `.recommendation-search` WXSS output.
- `pnpm agent:lint`: `agent-lint: ok`.
- `git diff --check`: clean.
- User confirmed local/preview behavior is ready to submit for owner review.

## Handoff / Archive Notes

- Final state: complete
- Archive path: `.agents/tasks/archive/2026-12-09-recommendation-sheet-keyboard-polish.md`
