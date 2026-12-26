# Task Record: BoFans Website Overall Refactor (博新闻 / 博退休 / 博Fans)

- State: complete
- Mode: full
- Started: 2026-12-26
- Branch: feat/bofans-site-refactor-20261226 (merged to main)
- Request: Overall review and major refactor of 博新闻, 博退休, and 博Fans web experience with plain human Chinese copy ("说人话"), richer newsroom construction, preserved Tencent Blue (`#0052D9`), global TencentSans font, and merge/push/Codex deploy handoff.

## Acceptance Boundaries

- Functional:
  - Plain, human, lively Chinese copy across 博新闻 (`/`), 博退休 (`/retire/bo/`), 博Fans 广场 (`/retire/bofans/`), 袁博公开资料 (`/retire/yuanbo/`), news detail pages (`/retire/news/[slug]/`), and unified community pages (`/retire/fans/`, `/retire/bo/codex-pet/`, `/retire/bo/boge-skill/`) while keeping strict factual integrity, non-official disclaimers, shared retirement calendar constants, canonical URLs, and shared Person `@id`.
  - Upgraded newsroom architecture: 10 permanent curated briefs (preserving all 6 legacy slugs + adding 4 verified late-2026 official Tencent Lighthouse briefs: QClaw migration, WorkBuddy ops, DeepSeek Harness, Lighthouse Agent console) + 6 outbound product-radar records (LightVela Dec/Nov updates, LoopForge v0.4.6 / 7100+ Stars, Lighthouse MCP Server, OrcaTerm, LightVela product entry), structured "30 秒看懂" highlights, homepage live wire + Yuanbo spotlight track + upgraded NewsExplorer, RSS, and sitemap.
  - Global self-hosted `TencentSans` (W3 weight 400 + W7 weight 700) tiered WOFF2 font slices under `apps/frontend-astro/public/fonts/tencentsans-{w3,w7}/` loaded in `Layout.astro` via `sitePath()`, preserving Tencent Blue (`#0052D9`) across light and dark modes with instant zero-flash theme switching.
- Verification:
  - `pnpm update:lighthouse-news`, `pnpm test:astro`, full `pnpm run verify`, `xmllint` on `rss.xml` and `sitemap.xml`, automated SEO/JSON-LD/local-link integrity checks across all 17 primary/detail pages, desktop (1440×900 light & dark) + mobile (390×844) browser visual & functional verification, and `pnpm agent:lint`.
- Docs Sync:
  - Updated `docs/agent/ARCHITECTURE.md`, `docs/agent/CONVENTIONS.md`, `docs/agent/ROUTING.md`, and `docs/agent/FRONTEND_DEBUG.md`.
- Safety:
  - Isolated clean worktree `/private/tmp/bo-chaos-site-refactor` from `origin/main` preserved the dirty `codex/zym-sticker` checkout untouched.
  - User explicitly authorized autonomous refactor, merging to `main`, pushing, and handing off deployment to Codex.
- Archive:
  - Archived to `.agents/tasks/archive/2026-12-26-bofans-site-refactor.md`.

## Actions

- Audited all existing Astro pages, components, styles, tests, CI workflows, and archive history on `origin/main` (`e96f0d7`).
- Verified late-2026 news from primary official sources: Tencent Cloud Developer Community articles (`2798748`, `2788300`, `2727729`, `2726642`, `2710300`), `github.com/Tencent/LoopForge` (`v0.4.6`, 7,100+ Stars), `lightvela.com/changelog` (Dec 2026 QQ Mail connector + Nov 2026 suite), and `orcaterm.com`.
- Created clean worktree `/private/tmp/bo-chaos-site-refactor` from `origin/main` and ran `pnpm install --frozen-lockfile`.
- Sliced `TencentSans-W3` (400) and `TencentSans-W7` (700) into tiered `unicode-range` WOFF2 bundles (~2.8MB total covering ASCII, punctuation, 100% of site characters, and all 3,755 GB2312 Level-1 common Chinese characters) under `apps/frontend-astro/public/fonts/`.
- Rewrote `news.ts`, `news.test.ts`, `rss.xml.ts`, `sitemap.xml.ts`, `Layout.astro`, `editorial.css`, `SiteShell.astro`, `NewsExplorer.astro`, `RetirementClock.astro`, `CommunityLinks.astro`, `index.astro`, `bo.astro`, `bofans.astro`, `retire/bofans.astro`, `yuanbo.astro`, `news/[slug].astro`, `fans.astro`, `bo/codex-pet.astro`, and `bo/boge-skill.astro`.
- Visual browser QA caught a 160ms light-to-dark color transition lag on links/buttons during theme toggle, awkward headline line-breaks, and a reused pet preview on the 合成大鸽子 card; fixed all three with atomic `.theme-switching`, tighter phrasing, and a dedicated Tencent Blue `鸽 Lv.MAX` emblem, then re-verified in the browser.
- Synced L2 agent docs and verified with `pnpm agent:lint` and `pnpm run verify`.

## Iteration Log

- Not applicable (Mode: full).

## Deferred Verification

- None.

## Decisions and Assumptions

- Kept all existing public URLs and all 6 legacy `/retire/news/[slug]/` routes intact while adding `/retire/bofans/` as the dedicated 博Fans hub.
- Preserved all SEO/schema invariants (`WebSite.name="博新闻"`, shared `Person @id`, exact `袁博` H1 on `/retire/yuanbo/`, strict `publishedAt` vs `observedAt` separation, and explicit `personFeatured` filtering so product updates are never misattributed to Yuanbo personally).
- Left Phaser game (`bo/yuanbo-game.astro`) and Reckful open-world map (`reckful.astro`) mechanics untouched; they inherit global `TencentSans` gracefully via `Layout.astro`.

## Files Touched

- `apps/frontend-astro/public/fonts/tencentsans-w3/*`
- `apps/frontend-astro/public/fonts/tencentsans-w7/*`
- `apps/frontend-astro/src/layouts/Layout.astro`
- `apps/frontend-astro/src/styles/editorial.css`
- `apps/frontend-astro/src/data/news.ts`
- `apps/frontend-astro/src/data/news.test.ts`
- `apps/frontend-astro/src/components/editorial/SiteShell.astro`
- `apps/frontend-astro/src/components/editorial/NewsExplorer.astro`
- `apps/frontend-astro/src/components/editorial/RetirementClock.astro`
- `apps/frontend-astro/src/components/editorial/CommunityLinks.astro`
- `apps/frontend-astro/src/pages/index.astro`
- `apps/frontend-astro/src/pages/bo.astro`
- `apps/frontend-astro/src/pages/bofans.astro`
- `apps/frontend-astro/src/pages/retire/bofans.astro`
- `apps/frontend-astro/src/pages/yuanbo.astro`
- `apps/frontend-astro/src/pages/fans.astro`
- `apps/frontend-astro/src/pages/bo/codex-pet.astro`
- `apps/frontend-astro/src/pages/bo/boge-skill.astro`
- `apps/frontend-astro/src/pages/news/[slug].astro`
- `apps/frontend-astro/src/pages/rss.xml.ts`
- `apps/frontend-astro/src/pages/sitemap.xml.ts`
- `docs/agent/ARCHITECTURE.md`
- `docs/agent/CONVENTIONS.md`
- `docs/agent/ROUTING.md`
- `docs/agent/FRONTEND_DEBUG.md`
- `.agents/tasks/archive/2026-12-26-bofans-site-refactor.md`

## Verification Evidence

- `pnpm update:lighthouse-news`: passed (source links unchanged).
- `xmllint --noout apps/frontend-astro/dist/rss.xml apps/frontend-astro/dist/sitemap.xml`: passed.
- Generated HTML integrity check: 17/17 principal & detail pages and 428 local links/assets passed (single H1, exact `袁博` H1 on `/yuanbo/`, valid JSON-LD, both TencentSans CSS links present, zero double `/retire/retire/` prefixes, zero broken local targets).
- `pnpm run verify`: passed (packages/utils 1/1, backend-nest 25/25 suites / 142 tests, Astro 9/9 contract tests, build:packages, build:backend, build:astro 23 pages).
- Browser visual & functional check on `http://127.0.0.1:4322` (1440×900 light/dark + 390×844 mobile): 0 console errors, 0 overflow, 10 TencentSans W3/W7 WOFF2 slices loaded HTTP 200, category/search/URL sync + empty reset verified, live countdown/copy/focus+Escape verified, instant zero-flash dark theme switch and persistence across routes verified.
- `pnpm agent:lint`: run before commit & push (see final verification).

## Handoff / Archive Notes

- Final state: complete
- Archive path: `.agents/tasks/archive/2026-12-26-bofans-site-refactor.md`
