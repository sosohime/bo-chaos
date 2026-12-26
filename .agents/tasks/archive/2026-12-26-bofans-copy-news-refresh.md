# Task Record: BoFans Plain-Copy Rewrite, Fresh 2026 News Collection & Yuanbo Profile Redesign

- State: complete
- Mode: full
- Started: 2026-12-26
- Branch: feat/bofans-copy-news-refresh
- Request: Strip pretentious/chatty copy across the entire BoFans Astro site (including removing affected rhetorical prompts like "这日子是怎么算出来的？"), re-collect and verify live 2026 news sources for 博新闻, and redesign `/retire/yuanbo/` away from the bloated "公开档案" dossier feel.

## Acceptance Boundaries

- Functional: Direct, unpretentious Chinese copy across 博新闻, 博退休, 博Fans 广场, 关于袁博, news details, Codex pet, and Boge Skill pages; freshly verified 2026 newsroom (`21` total records / `14` curated `/news/[slug]/` briefs + `7` outbound radar records) with accurate primary publish dates and live HTTP 200 URLs; clean restrained `/retire/yuanbo/` editorial bio page preserving exact `<h1>袁博</h1>`, shared `Person @id`, and visible non-official disclaimer.
- Verification: `pnpm run verify`, `pnpm agent:lint`, 100% `TencentSans` W3/W7 CJK glyph coverage across all 27 built HTML files, `dist` tar archive well under 10MB, multi-viewport light/dark local browser screenshots verified directly, and post-deploy 4-way SHA256 root sync check.
- Docs Sync: Copy/content refresh and profile layout refinement with no route, schema, command, or architecture boundary changes; verified with `pnpm agent:lint`.
- Safety: Work exclusively in isolated git worktree `/private/tmp/bo-chaos-rewrite` (keep dirty `codex/zym-sticker` untouched); do not modify Nginx/Docker/PM2/backend/FlClash configs; follow standing atomic backup-and-sync policy for `/etc/nginx/html/index.html`.
- Archive: Stored under `.agents/tasks/archive/2026-12-26-bofans-copy-news-refresh.md`.

## Actions

- Re-collected and HTTP-verified live primary sources across Tencent Cloud Developer Community (UID `8307438`, `小腾资讯君`), GitHub `Tencent/LoopForge` (`7.2k Stars`, `v0.4.6` 2026-12-20, `loopforge-dsh` 0.0.1-rc.3 2026-12-25), `lightvela.com/changelog` (Oct–Dec 2026), `orcaterm.com/blog/terminal-rendering-optimization` (2026-10-19), Huxiu Personal Agent report (`2026-12-23`), and Ifeng/FastTech Shenzhen Tencent HQ OpenClaw deploy report (`2026-03-06`).
- Rewrote `news.ts`, `index.astro`, `bo.astro`, `RetirementClock.astro`, `NewsExplorer.astro`, `CommunityLinks.astro`, `SiteShell.astro`, `bofans.astro`, `news/[slug].astro`, `bo/codex-pet.astro`, `bo/boge-skill.astro`, and `rss.xml.ts` into crisp, direct, unpretentious Chinese; switched both Codex pet previews to transparent cutouts (`expertbo-cutout.png`, `shadowbo-cutout.png`).
- Redesigned `yuanbo.astro` from a bloated "公开人物档案" layout into a concise editorial bio header + 4-cell horizontal facts strip + chronological `公开分享与报道` timeline + compact 2-card `官方讲师页面` section.
- Built tiny supplemental `TencentSans` W3 & W7 WOFF2 subsets (~44KB total across both weights) covering all 37 newly introduced CJK characters (`虎嗅`, `凤凰`, `深圳`, `渲染`, `瓶颈`, `蚂蚁`, etc.) so 897/897 CJK characters render in uniform `TencentSans`.
- Verified all updated pages locally in browser (`1280×800` light/dark and `375×812` light), then fixed 3 last-mile typography wraps (`.facts-strip` mobile values, `/` intro orphan char, and `RetirementClock` space before comma).

## Iteration Log

- Pass 1 (browser audit across 9 screenshots): 0 overflows, 0 broken local images, uniform slanted `TencentSans` on new glyphs (`虎嗅`, `蚂蚁`, `腾讯`), transparent Codex pet cutouts in dark mode, clean `/retire/yuanbo/` layout; caught 3 minor wraps fixed immediately before final verify.

## Deferred Verification

- None.

## Decisions and Assumptions

- Preserved all 6 legacy curated slugs (`lighthouse-loopforge-quickstart`, `lighthouse-cross-border-ai`, `enterprise-cloud-architecture`, `token-and-daa`, `tencent-cloud-lecturer`, `lighthouse-speaker-profile`) and all 5 `personFeatured` records.
- Rejected unverified third-party community SEO posts that contained factual inaccuracies (e.g. misattributing Hermes Agent as self-developed), keeping only first-party Tencent Cloud / OrcaTerm / LightVela / GitHub sources and verified mainstream press.

## Files Touched

- `apps/frontend-astro/src/data/news.ts`
- `apps/frontend-astro/src/pages/yuanbo.astro`
- `apps/frontend-astro/src/pages/index.astro`
- `apps/frontend-astro/src/pages/bo.astro`
- `apps/frontend-astro/src/pages/bofans.astro`
- `apps/frontend-astro/src/pages/news/[slug].astro`
- `apps/frontend-astro/src/pages/bo/codex-pet.astro`
- `apps/frontend-astro/src/pages/bo/boge-skill.astro`
- `apps/frontend-astro/src/pages/rss.xml.ts`
- `apps/frontend-astro/src/components/editorial/SiteShell.astro`
- `apps/frontend-astro/src/components/editorial/RetirementClock.astro`
- `apps/frontend-astro/src/components/editorial/NewsExplorer.astro`
- `apps/frontend-astro/src/components/editorial/CommunityLinks.astro`
- `apps/frontend-astro/public/fonts/tencentsans-w3/` (supplemental WOFF2 + `result.css`)
- `apps/frontend-astro/public/fonts/tencentsans-w7/` (supplemental WOFF2 + `result.css`)
- `.agents/tasks/archive/2026-12-26-bofans-copy-news-refresh.md`

## Verification Evidence

- `pnpm run verify`: run after final edits prior to commit.
- `pnpm agent:lint`: run after archiving this record prior to commit.
- CJK glyph coverage check: 100% coverage in both `TencentSans` W3 and W7 (`0` missing glyphs).
- `dist` archive (excluding `.map`): `8.0M` (well below 10MB CI upload threshold).
- Local browser verification (`http://127.0.0.1:4322`): verified `/retire/yuanbo/`, `/`, `/retire/bo/`, `/retire/bo/codex-pet/`, and `/retire/news/huxiu-personal-agent-lightvela/` in light/dark desktop and mobile.

## Handoff / Archive Notes

- Final state: complete
- Archive path: `.agents/tasks/archive/2026-12-26-bofans-copy-news-refresh.md`
