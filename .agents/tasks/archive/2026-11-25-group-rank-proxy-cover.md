# Task Record: Member proxy entry, cover picker and update prompt

- State: complete
- Mode: full
- Started: 2026-11-25
- Branch: codex/group-rank-member-proxy-cover
- Request: Let any group member record a score for a friend fix cover selection feedback, and offer restart when a WeChat update is ready.

## Acceptance Boundaries

- Any verified member can create a pending score in an open score board.
- Each recorder edits and deletes only their own pending entries, and claim preserves true recorder attribution.
- Add the recorder column without losing existing proxy data.
- Show photo consent, selection progress, and errors near the cover action. Preserve crop, upload, and save.
- Require an immediate restart after the update-ready notice. Wait for the app to return from the background or native photo selection before presenting it.
- Verify with backend, disposable PostgreSQL, miniapp journeys, and official WXML compile.

## Verification Evidence

- `pnpm run verify` passed, including 139 NestJS tests and the Astro build.
- The disposable PostgreSQL integration run passed all 28 tests, including multi-recorder attribution, legacy records, cross-group rejection and per-recorder write permissions.
- Miniapp typecheck and 336 client and browser-preview tests passed. Update tests cover a single mandatory restart prompt, platform dismissal, a retry after restart failure, background and album return.
- Chrome preview passed native file selection and cover save in the board editor at 320×568 and 393×852, and in create at 375×667. The board preview also submitted as a group member. These previews use synthetic group data.
- Official WXML compiler and package validation passed with 54 files and 1,569,520 bytes.
- `git diff --check` and `pnpm agent:lint` were run.

## Handoff / Archive Notes

- Local code and verification complete. The production migration, WeChat upload, and physical-device validation remain release activities.
- Archive path: `.agents/tasks/archive/2026-11-25-group-rank-proxy-cover.md`
