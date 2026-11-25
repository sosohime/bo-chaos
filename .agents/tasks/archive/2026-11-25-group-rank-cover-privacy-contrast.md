# Task Record: Cover privacy error and contrast

- State: handoff
- Mode: full
- Started: 2026-11-25
- Branch: codex/group-rank-member-proxy-cover
- Request: Diagnose the cover picker failure and restore contrast after a custom image is selected.

## Acceptance Boundaries

- Reproduce the native failure. Keep WeChat's permission controls and explain account-level denial separately from picker or decoding failure.
- Keep cover lettering and controls readable over bright and dark user images in both editor and board.
- Verify error states, crop and save, and normal artifact compilation.

## Actions

- Reproduced the 1.0.7 failure in WeChat Developer Tools. Native privacy query succeeded with `needAuthorization: false`; `wx.chooseMedia` returned `errno: 112`, missing privacy declaration.
- Added operation-specific error states and a darker scrim behind custom cover lettering, plus explicit foreground colors on native text.

## Verification Evidence

- Updated WeChat simulator reproduces the account-level denial and identifies the exact privacy declaration to add.
- Synthetic browser selection and crop/save passed for white and black covers at 320 and 393 px. White-cover contrast measured 5.69:1 at the tested bright edge with minimum dimming.
- 338 client and preview tests passed. Typecheck and official WXML validation passed, 54 files and 1,571,364 bytes.
- Successful native album selection remains blocked by the official privacy declaration. The previous uploaded development version remains 1.0.7.

## Handoff / Archive Notes

- Final state: handoff for the account operator to update the privacy declaration.
- Archive path: `.agents/tasks/archive/2026-11-25-group-rank-cover-privacy-contrast.md`
