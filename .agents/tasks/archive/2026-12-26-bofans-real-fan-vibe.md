# Task Record: BoFans Authentic Fan-Site Rewrite & Interactive Retirement Cheer

- State: complete
- Mode: full
- Started: 2026-12-26
- Branch: feat/bofans-real-fan-vibe
- Request: Replace the overly academic/legalistic copy with authentic, playful BoFans fan-site voice across 博退休, 博新闻, 关于袁博, and 博Fans 广场, restore classic BoFans memes ("普大喜奔，转发到五个群", "AI焕新 · 智启新局", "可以不用，但不能没有"), add an interactive retirement cheer button, and ensure 100% authentic TencentSans font subsets.

## Acceptance Boundaries

- Functional: Warm, witty, unpretentious BoFans fan-site voice across all public pages; restored classic "普大喜奔" share text + localStorage-backed `催博哥早退` interactive button with rotating BoFans lines on `/retire/bo/`; `博FANS 宇宙` creation showcase on `/retire/yuanbo/` while preserving exact `<h1>袁博</h1>`, shared `Person @id`, and visible non-official footer/note; zero academic "收录原则" / "海边躺椅示意图" / "核对于" UI clutter; 100% authentic `TencentSans W3/W7` font chunks (purged accidental `SanariFont` chunks).
- Verification: `pnpm run verify`, `pnpm agent:lint`, live browser visual + interactive click verification across desktop & mobile, font name-table audit (`TencentSans` only), `dist` tar size `8.0M`, and post-deploy 4-way SHA256 root sync verification.
- Docs Sync: Pure copy, interaction, and font-subset polish with no routing, command, schema, or architecture changes; verified with `pnpm agent:lint`.
- Safety: Work exclusively in isolated git worktree `/private/tmp/bo-chaos-fans-vibe` (leave dirty `codex/zym-sticker` untouched); do not modify Nginx/Docker/PM2/backend/FlClash configs; follow standing atomic backup-and-sync policy for `/etc/nginx/html/index.html`.
- Archive: Stored under `.agents/tasks/archive/2026-12-26-bofans-real-fan-vibe.md`.

## Actions

- Audited authentic BoFans repo voice from `packages/agent-skills/skills/boshuo/SKILL.md`, pre-editorial `bo.astro` (`4d24246`), `fans.astro`, and `yuanbo-game/data.ts`.
- Rewrote `RetirementClock.astro` and `bo.astro` with classic "普大喜奔，距离博哥退休还有……转发到五个群再看你的头像，是真的！" share text, interactive `催博哥早退 +N` button with rotating BoFans cheer lines persisted in `localStorage` (`bo-urge-count`), `AI焕新 · 智启新局` caption Easter egg, and fan-friendly milestone labels.
- Rewrote `news.ts`, `index.astro`, `yuanbo.astro`, `bofans.astro`, `NewsExplorer.astro`, `CommunityLinks.astro`, `SiteShell.astro`, and `news/[slug].astro` into lively, readable fan-site Chinese; removed the academic "收录原则" box and `核对于` card prefixes (keeping `核对于：` inside `rss.xml.ts` for RSS compatibility); added `博FANS 宇宙` showcase on `/retire/yuanbo/`.
- Audited all WOFF2 font name tables, purged accidental `SanariFont` files from `tencentsans-{w3,w7}/`, and rebuilt supplemental `extra-ts-*.woff2` chunks strictly from verified `TencentSans W3` / `TencentSans W7` chunks in `01ea1b8` (53/55 new glyphs covered natively, 0 blank glyphs).
- Visually verified all pages and interactive cheer clicks in browser (`1280×800` & `375×812`) and fixed 3 minor 1-word wraps.

## Iteration Log

- Pass 1 (browser audit across 6 screenshots): Caught blank `嘎` glyph and upright `居` glyph caused by accidental `SanariFont` chunks from an external CDN, plus 3 minor wraps (`笔。`, `尊。`, `Skill。`).
- Pass 2 (font audit & re-verify): Purged every `SanariFont` file, verified every remaining `.woff2` reports `TencentSans W3`/`W7`, confirmed `这波属于是嘎嘎加速退休` and `居然还带存档。` render crisply in slanted `TencentSans` with zero orphan wraps.

## Deferred Verification

- None.

## Decisions and Assumptions

- Kept `核对于：` in `rss.xml.ts` so existing RSS tests (`news.test.ts`) pass while removing dry academic `核对于` labels from visible UI cards.
- Preserved exact `<h1>袁博</h1>` on `/retire/yuanbo/` (with `大家叫他博哥` outside the H1), shared `Person @id`, `siteName="博新闻"` on `/`, and visible non-official notes per `CONVENTIONS.md`.

## Files Touched

- `apps/frontend-astro/src/components/editorial/RetirementClock.astro`
- `apps/frontend-astro/src/components/editorial/NewsExplorer.astro`
- `apps/frontend-astro/src/components/editorial/CommunityLinks.astro`
- `apps/frontend-astro/src/components/editorial/SiteShell.astro`
- `apps/frontend-astro/src/data/news.ts`
- `apps/frontend-astro/src/pages/bo.astro`
- `apps/frontend-astro/src/pages/index.astro`
- `apps/frontend-astro/src/pages/yuanbo.astro`
- `apps/frontend-astro/src/pages/bofans.astro`
- `apps/frontend-astro/src/pages/news/[slug].astro`
- `apps/frontend-astro/public/fonts/tencentsans-w3/` (purged SanariFont, added genuine `extra-ts-*.woff2` + `result.css`)
- `apps/frontend-astro/public/fonts/tencentsans-w7/` (purged SanariFont, added genuine `extra-ts-*.woff2` + `result.css`)
- `.agents/tasks/archive/2026-12-26-bofans-real-fan-vibe.md`

## Verification Evidence

- `pnpm run verify`: run after final edits prior to commit.
- `pnpm agent:lint`: run after archiving this record prior to commit.
- Font table audit: 100% of WOFF2 files in `tencentsans-w3/` and `tencentsans-w7/` verified as `TencentSans W3` / `TencentSans W7`.
- `dist` archive (excluding `.map`): `8.0M`.
- Local browser verification (`http://127.0.0.1:4322`): verified `/retire/bo/` (`+9` cheer state with crisp `嘎嘎加速退休`), `/retire/yuanbo/`, `/`, and `/retire/bofans/` with 0 overflows and 0 broken images.

## Handoff / Archive Notes

- Final state: complete
- Archive path: `.agents/tasks/archive/2026-12-26-bofans-real-fan-vibe.md`
