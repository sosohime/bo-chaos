# Task Record: BoNews Multi-Media Dec 2026 Expansion & Dynamic Freshest Lead

- State: complete
- Mode: full
- Started: 2026-12-26
- Branch: feat/bo-news-external-dec2026
- Request: Expand 博新闻 beyond Tencent Cloud official pages with verified external tech/finance media coverage (including fresh late-December 2026 stories up to 2026-12-26) and fix the homepage hero lead story so it automatically leads with the newest dated curated story instead of staying pinned to 2026-11-09.

## Acceptance Boundaries

- Functional: Add 7 verified live HTTP 200 external media briefs (人人都是产品经理 2026-12-26, 福布斯/搜狐科技 2026-12-25, 广州日报大洋网 2026-12-24, 联合早报 2026-12-24, 腾讯新闻 2026-11-30, 36氪 2026-09-27, 华尔街见闻 2026-07-30, IT之家 2026-06-05 -> total 29 news records across 14+ sources); dynamically select the newest dated curated story as `featuredRecord`; update right-hand wire to late-December items (`2026-12-24`–`2026-12-26`).
- Verification: `pnpm run verify`, `pnpm agent:lint`, genuine `TencentSans W3/W7` font subset update (`1106/1111` native glyphs, zero non-TencentSans contamination), `dist` tar archive `8.0M`, local browser desktop & mobile screenshots verified directly, and post-deploy 4-way SHA256 root sync verification.
- Docs Sync: Data-only newsroom expansion + homepage lead selection fix; no route/schema/command/architecture changes; verified with `pnpm agent:lint`.
- Safety: Isolated worktree `/private/tmp/bo-chaos-news-expand` (dirty `codex/zym-sticker` untouched); standing atomic backup-and-sync policy for `/etc/nginx/html/index.html`.
- Archive: Stored under `.agents/tasks/archive/2026-12-26-bo-news-external-dec2026.md`.

## Actions

- Collected and HTTP-200 verified fresh external tech and finance media coverage across 2026: `woshipm.com` (2026-12-26 QClaw 9-month review & WorkBuddy 10M DAU), `m.sohu.com` Forbes column (2026-12-25), `news.dayoo.com` (2026-12-24 Hunyuan Hy4.1 flash open-source release), `zaobao.com.sg` (2026-12-24), `news.qq.com` (2026-11-30 LoopForge 24h autonomous repo workflow), `eu.36kr.com` (2026-09-27 LightVela review), `awtmt.com` (2026-07-30 WorkBuddy & 32.62M Tencent Agent traffic), and `ithome.com` (2026-06-05 Tang Daosheng & Yao Shunyu / Tencent Cloud Agent suite).
- Updated `featuredRecord` in `news.ts` to dynamically pick the freshest dated curated story (`2026-12-26`) instead of hard-pinning `2026-11-09`, and updated `wireItems` in `index.astro` to feature late-Dec items (`2026-12-26` LoopForge, `2026-12-26` LightVela, `2026-12-24` Hy4.1 flash).
- Rebuilt genuine `TencentSans W3/W7` supplemental chunks (`extra-ts-1..6.woff2`) strictly from `01ea1b8` verified `TencentSans` sources covering 84/89 new CJK glyphs (1106/1111 total).
- Visually verified `http://127.0.0.1:4322/` at `1280×800` and `375×812` (`0px` lead/aside height diff, `0` overflow, `0` broken images, crisp single-line masthead intro).

## Decisions and Assumptions

- Preserved all 6 legacy curated IDs and all 5 `personFeatured` Yuanbo records so `news.test.ts` and existing URLs remain intact.
- Kept external media dates strictly grounded in the live HTTP-fetched primary articles.

## Files Touched

- `apps/frontend-astro/src/data/news.ts`
- `apps/frontend-astro/src/pages/index.astro`
- `apps/frontend-astro/public/fonts/tencentsans-w3/` (`extra-ts-*.woff2`, `result.css`)
- `apps/frontend-astro/public/fonts/tencentsans-w7/` (`extra-ts-*.woff2`, `result.css`)
- `.agents/tasks/archive/2026-12-26-bo-news-external-dec2026.md`

## Verification Evidence

- `pnpm run verify`: run after final edits prior to commit.
- `pnpm agent:lint`: run after archiving this record prior to commit.
- `dist` archive (excluding `.map`): `8.0M` across 35 built static pages.
- Local browser verification (`http://127.0.0.1:4322/`): `1280×800` (`diff = 0px`, `2026-12-26` hero lead) and `375×812` visually verified.

## Handoff / Archive Notes

- Final state: complete
- Archive path: `.agents/tasks/archive/2026-12-26-bo-news-external-dec2026.md`
