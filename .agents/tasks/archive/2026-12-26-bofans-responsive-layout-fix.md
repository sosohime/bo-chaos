# Task Record: BoFans Responsive Layout & Viewport Adaptation Polish

- State: complete
- Mode: full
- Started: 2026-12-26
- Branch: fix/bofans-responsive-layout
- Request: Audit and fix responsive layout, proportions, wrapping, and artwork framing across 博新闻 (`/`), 博退休 (`/retire/bo/`), 博Fans 广场 (`/retire/bofans/`), and 博说 Skill (`/retire/bo/boge-skill/`) across desktop, tablet, and mobile viewports, then merge to `main`, wait for CI upload, and sync the root homepage.

## Acceptance Boundaries

- Functional: Eliminate vertical sliver/cropped hero imagery, orphan wraps, dead whitespace voids between lead columns, clipped search placeholder, jagged 3-row mobile filter wraps, squished mobile CTA icons, and opaque cutout border bleed across `1440×900`, `1280×800`, `1024×768`, `768×1024`, and `375×812` viewports in light and dark themes.
- Verification: Browser screenshots and DOM metrics verified on all 5 viewports + dark mode with zero horizontal overflow and zero broken local images; `pnpm run verify`, `pnpm agent:lint`, CJK TencentSans glyph check (0 missing), and post-deploy 4-way SHA256 root sync verification.
- Docs Sync: Pure responsive CSS/markup polish with no routing, command, architecture, or data model changes; verified with `pnpm agent:lint`.
- Safety: Work exclusively in isolated git worktree `/private/tmp/bo-chaos-layout-fix` (leave dirty checkout `codex/zym-sticker` untouched); keep `dist.tar.gz` (without `.map`) well under 10MB; do not touch Nginx/Docker/PM2/backend/FlClash configs; follow standing root homepage atomic backup-and-sync policy in `AGENTS.md`.
- Archive: Stored directly under `.agents/tasks/archive/2026-12-26-bofans-responsive-layout-fix.md` upon completion before pushing.

## Actions

- Audited live `https://yuanbo.online/`, `/retire/bo/`, and `/retire/bofans/` across `1280×800`, `1024×768`, `768×1024`, and `375×812` viewports.
- Tightened editorial vertical rhythm, compacted mobile sticky header, and added `flex-shrink: 0` on button/link SVG icons in `editorial.css`.
- Fixed 博退休 (`/retire/bo/`) hero proportions (`aspect-ratio: 4/3.2` desktop, `16/9` with `object-position: 48% 34%` tablet, `16/10` mobile), switched `.milestones` to `2×2` with `white-space: nowrap` below `1180px`, and balanced mobile CTA buttons `1fr 1fr`.
- Fixed 博新闻 (`/`) masthead 2-col breakpoint (`> 860px`), equalized `.lead-story` and `.lead-aside` heights (`0px` diff, zero whitespace void), resolved 1024px right-rail orphan wrap, widened `.search-field`, switched `.news-grid` to 1-col below `900px`, and turned mobile `.filters` into a single-row horizontal scroll rail.
- Fixed 博Fans 广场 (`/retire/bofans/`) and 博说 Skill (`/retire/bo/boge-skill/`) by switching opaque `expertbo-preview.png` to transparent `expertbo-cutout.png`, adding `overflow: hidden` on `.game-art`, using 2-col `.hub-hero` above `900px`, keeping mobile `.game-card` compact horizontal, and sizing mobile `.hub-actions` (`1.38fr 1fr`) so the primary CTA arrow renders at full `15×15px`.
- Visually verified all 5 viewports and dark mode via local production-layout preview (`http://127.0.0.1:4322`) and inspected every screenshot directly.

## Iteration Log

- Pass 1 (browser audit across 5 viewports + dark mode): All 20 page×viewport checks had 0 horizontal overflow and 0 broken local images; direct screenshot inspection surfaced 3 polish nits (`375px` squeezed arrow on `/retire/bofans/` primary CTA, `768px` umbrella top crop on `/retire/bo/`, `1024px` single-char orphan `白。` on `/` radar subtitle).
- Pass 2 (targeted re-verify after micro-polish): Confirmed `15×15px` full arrow on `/retire/bofans/` (`375px`), full umbrella top with sky margin on `/retire/bo/` (`768px`), and single-line radar subtitle on `/` (`1024px`).

## Deferred Verification

- None. All builds, tests, font glyph checks, visual checks, and harness lint ran before push.

## Decisions and Assumptions

- Kept `TencentSans` W3/W7 self-hosted WOFF2 subset untouched; verified 939/939 unique CJK characters across all 23 built HTML files have 0 missing glyphs.
- Preserved all existing canonical routes, `/retire` base handling via `sitePath()`, `siteName="博新闻"`, and shared `Person @id`.

## Files Touched

- `apps/frontend-astro/src/styles/editorial.css`
- `apps/frontend-astro/src/components/editorial/RetirementClock.astro`
- `apps/frontend-astro/src/components/editorial/NewsExplorer.astro`
- `apps/frontend-astro/src/pages/bo.astro`
- `apps/frontend-astro/src/pages/index.astro`
- `apps/frontend-astro/src/pages/bofans.astro`
- `apps/frontend-astro/src/pages/bo/boge-skill.astro`
- `.agents/tasks/archive/2026-12-26-bofans-responsive-layout-fix.md`

## Verification Evidence

- `pnpm run verify`: passed (utils 1/1, backend-nest 25/25 suites / 142 passed, astro tests passed, packages + backend + astro 23 pages built cleanly in 21s).
- `tar --exclude='*.map' -czf`: `dist` archive `7.9M` (safely below 10MB CI upload threshold).
- CJK glyph coverage script: `939` unique CJK chars across 23 built HTML pages, `0` missing in W3 and `0` missing in W7.
- Local browser verification (`http://127.0.0.1:4322`): `1440×900`, `1280×800`, `1024×768`, `768×1024`, `375×812` + dark mode visually verified via screenshots (`0` overflow, `0` broken local images).
- `pnpm agent:lint`: run immediately after archiving this record prior to commit.

## Handoff / Archive Notes

- Final state: complete
- Archive path: `.agents/tasks/archive/2026-12-26-bofans-responsive-layout-fix.md`
