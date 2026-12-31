# Task Record: 2027 New Year Landing Page and Mobile MV Player

- State: complete
- Mode: full
- Started: 2026-12-31
- Branch: feat/bo-2027-newyear
- Request: Build a dedicated 2027 New Year landing page on BoFans featuring the 2027 Bo哥贺岁曲 MV with mobile-friendly portrait/landscape switching, connect site entry points, refine copy/cast names per user review, and deploy via Codex.

## Acceptance Boundaries

- Functional:
  - Dedicated 2027 New Year page at `/retire/2027/` (`src/pages/2027.astro` + compatibility `src/pages/retire/2027.astro`).
  - Mobile-friendly HTML5 video player supporting portrait and landscape switching (Fullscreen + ScreenOrientation lock with CSS 90-degree rotated theater fallback for iOS/WeChat, physical orientation sync, and native iOS fullscreen fallback).
  - Supports switching between 四人版 (`four-corners`) and 纯歌词版 (`lyrics`), 720P/1080P quality switching preserving playback time, synced interactive lyrics from `lyrics.srt`, MP3 audio-only playback, and 4 animated character stickers (`杭州思想团创始人（不拍私房）`, `一鸣总`, `博哥`, `杨毅是谁`).
  - Entry points connected from global nav/footer (`SiteShell`), BoNews homepage (`index.astro`), BoFans hub (`bofans.astro`), `CommunityLinks.astro`, and `sitemap.xml.ts`.
- Verification:
  - Clean `pnpm install --frozen-lockfile` in `/private/tmp/bo-chaos-2027-newyear`.
  - Full `pnpm run verify` (`test:ci`, `build:packages`, `build:backend`, `build:astro`) and `pnpm agent:lint`.
  - Local production-layout preview inspection by user and browser verifier on `http://127.0.0.1:4322/retire/2027/`.
- Docs Sync:
  - Updated `docs/agent/CONVENTIONS.md`, `docs/agent/COMMANDS.md`, and `docs/agent/ROUTING.md`.
- Safety:
  - Heavy MP4/MP3 media (~191 MB) served from `/usr/soso/static/2027/` on `bo-chaos-101` (`/static/2027/...`) outside git/CI tarballs.
  - Back up and atomically replace `/etc/nginx/html/index.html` after CI deploys per standing release rule.
- Archive:
  - Archived under `.agents/tasks/archive/2026-12-31-bo-2027-newyear-page.md`.

## Actions

- Adopted clean worktree `/private/tmp/bo-chaos-2027-newyear` (`feat/bo-2027-newyear`) and pre-transcoded 720p/1080p faststart MP4s, MP3, WebP posters, and 4 GIF stickers.
- Replaced symlinked `node_modules` with clean `pnpm install --frozen-lockfile`.
- Implemented `src/data/newyear2027.ts`, `src/data/newyear2027.test.ts`, `src/pages/2027.astro`, `src/pages/retire/2027.astro`, and updated `SiteShell.astro`, `editorial.css`, `index.astro`, `bofans.astro`, `CommunityLinks.astro`, `sitemap.xml.ts`, `preview-production.mjs`, and `package.json`.
- Updated cast names and simplified copy to plain natural Chinese per user review on local preview (`杭州思想团创始人（不拍私房）`, `一鸣总` -> `优雅，就是优雅。`, `博哥`, `杨毅是谁`).
- Synced L2 docs (`CONVENTIONS.md`, `COMMANDS.md`, `ROUTING.md`) and ran full verification.
- Handed off deployment (media upload to `bo-chaos-101:/usr/soso/static/2027/`, push to `origin main`, CI rollout, atomic `/etc/nginx/html/index.html` sync, and live verification) to Codex.

## Iteration Log

- User reviewed `http://127.0.0.1:4322/retire/2027/`, requested exact cast names and removing AI-style copy phrasing, then requested changing 一鸣总's caption to `优雅，就是优雅。` and approved immediate deployment.

## Deferred Verification

- Live production HTTP/Range verification executed in the Codex deployment step.

## Decisions and Assumptions

- Public route is `/retire/2027/` under existing Nginx `/retire` alias; no Nginx config changes required.
- Heavy MP4/MP3 assets live at `/usr/soso/static/2027/` served under existing Nginx `/static` alias with HTTP byte-range streaming.

## Files Touched

- `apps/frontend-astro/public/2027/*`
- `apps/frontend-astro/src/data/newyear2027.ts`
- `apps/frontend-astro/src/data/newyear2027.test.ts`
- `apps/frontend-astro/src/pages/2027.astro`
- `apps/frontend-astro/src/pages/retire/2027.astro`
- `apps/frontend-astro/src/components/editorial/SiteShell.astro`
- `apps/frontend-astro/src/components/editorial/CommunityLinks.astro`
- `apps/frontend-astro/src/styles/editorial.css`
- `apps/frontend-astro/src/pages/index.astro`
- `apps/frontend-astro/src/pages/bofans.astro`
- `apps/frontend-astro/src/pages/sitemap.xml.ts`
- `apps/frontend-astro/scripts/preview-production.mjs`
- `package.json`
- `docs/agent/CONVENTIONS.md`
- `docs/agent/COMMANDS.md`
- `docs/agent/ROUTING.md`
- `.agents/tasks/archive/2026-12-31-bo-2027-newyear-page.md`

## Verification Evidence

- `pnpm run verify`: passed (packages/utils 1/1, backend-nest 142 passed / 25 suites, astro 12/12 across 3 test files, packages/backend/astro builds succeeded; 37 Astro pages built).
- `pnpm agent:lint`: exited 0 (informational `agents-toc-check` warning only; `AGENTS.md` still links all L2 docs).
- User visually reviewed `http://127.0.0.1:4322/retire/2027/` and approved deployment after copy tweaks.

## Handoff / Archive Notes

- Final state: complete
- Archive path: `.agents/tasks/archive/2026-12-31-bo-2027-newyear-page.md`
