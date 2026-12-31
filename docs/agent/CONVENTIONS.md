# Agent Conventions

Follow existing code first. These conventions document current patterns and guardrails.

## TypeScript and Workspace

- Use TypeScript throughout.
- Keep package imports consistent with existing aliases such as `@/` inside apps and `@mono/*` for workspace packages.
- Prefer `rg` for search.
- Do not introduce new dependencies unless the task clearly requires them.

## Nest Backend

- Keep controllers thin: parse request data, call services, return DTO-like objects.
- Put Prisma queries and mutations in services.
- Use `AuthGuard` for protected bofans routes.
- Use `Logger` for notable backend operations and failures.
- Keep route prefixes consistent: existing bofans routes live under `bofans/*`.
- Avoid changing response shapes without checking all frontend consumers.
- Return BoFans API payloads as `{ data, meta? }`; pagination metadata belongs in `meta`.
- Keep upload handling in the shared backend upload service rather than controllers.

## Prisma

- Schema source: `packages/prisma-client/prisma/schema.prisma`.
- Generated client output: `packages/prisma-client/dist`.
- Do not edit generated client output by hand.
- If schema changes, update `docs/agent/DATA_MODEL.md` and consider migration implications.
- Prefer additive schema changes when possible.

## Admin Next

- Admin uses Next app router under `apps/front-next-admin/src/app/`.
- Client pages use `"use client"` where hooks/state are needed.
- Use existing shadcn-style UI components from `src/components/ui/`.
- Use `apiFetch` from `src/lib/api-client.ts` unless a file already uses a narrower local wrapper.
- Use shared DTOs from `@mono/types`; do not import `@mono/prisma-client` in admin UI code.
- Remember `basePath` is `/rpg/admin`.

## Miniapp Taro

- Use the `http` helper from `apps/miniapp-taro/src/lib/request.ts`.
- The request helper handles JWT storage and 401 re-login.
- Keep page config, TSX, and SCSS together under each page folder.
- Do not switch the production `BASE_URL` casually.
- Configure the API base URL through `BOFANS_API_BASE_URL`; do not hard-code production API targets in source.
- Use shared DTOs from `@mono/types`; do not import `@mono/prisma-client` in miniapp code.
- Use pagination and `lazyLoad` for image-heavy history grids instead of rendering every historical upload at once.

## Astro

- Use Astro pages for static/public routes.
- Prefer Astro components for static route shells, layout, and link sections.
- Keep React components as narrow client islands for stateful interactions such as countdowns and copy buttons.
- Do not wrap a React client island inside a static React parent when an Astro wrapper can own the structure.
- The public entity homepage source is `apps/frontend-astro/src/pages/index.astro`. Its generated `dist/index.html` is deployed to the Nginx document root at `/`, while its assets continue to resolve under `/retire` through `sitePath()`.
- Frame the root homepage as the independently maintained `博新闻` fan-news column, not a personal homepage or promotional profile. The visible H1 may use the column name; retain the precise subject phrase in the page title, description, introduction, cited summaries, and structured data. Use only attributable public professional facts, avoid real-person likenesses without approval, and include a clear non-official disclaimer.
- Keep the root homepage site-name signals consistent: pass `siteName="博新闻"` to `Layout` and use `博新闻` as the structured `WebSite.name`. Other Astro pages retain the layout default `博Fans` unless their own public identity requires an explicit override.
- Keep the source-backed Yuanbo person profile at `/retire/yuanbo/`, with an exact `袁博` H1, a visible fan-maintained disclaimer, and one shared canonical Person `@id` referenced by both the profile page and the root `博新闻` homepage.
- Public site routes are deployed under `/retire`. Build internal links and public asset URLs with `sitePath('/...')` from `apps/frontend-astro/src/lib/site-paths.ts`; do not hard-code `/retire` in page/component source.
- `sitePath()` removes the deploy prefix only during Astro development so all local routes/assets work; `siteUrl()` always includes the production prefix, independent of dev mode. Production preview must mount `dist/` at `/retire` and its homepage at `/`.
- Build absolute canonical and sitemap URLs with `siteUrl('/...')`; keep the preferred public route under `/retire` even when local compatibility routes render the same page. The root entity homepage is the explicit exception and uses `${SITE_ORIGIN}/` as its canonical URL.
- Place public assets relative to the deploy root, such as `apps/frontend-astro/public/codex-pets/example.png`, not under `apps/frontend-astro/public/retire/`.
- Retirement countdown pages use `src/components/tuixiu/countdown.astro` with a small browser script instead of React hooks, avoiding stale Vite React chunks in Chrome.
- Bo news and Bo retirement use the newer `src/components/editorial/RetirementClock.astro`; the previous component still serves other countdown pages. Keep copy immediate and honestly labelled; never simulate AI generation delays. Use shared start/target calendar dates in UTC+8, clamp progress to 0–100%, and stop timer work while the page is hidden.
- Editorial pages (including Bo news, 2027 New Year landing page `/2027/`, Bo retirement, BoFans hub `/bofans/`, Yuanbo profile, news details, `/fans/`, `/bo/codex-pet/`, and `/bo/boge-skill/`) share `SiteShell.astro`, Tencent Blue (`#0052D9`) tokens, and global `TencentSans` W3/W7 self-hosted chunked WOFF2 webfonts under `public/fonts/tencentsans-{w3,w7}/` loaded via `sitePath()`. Theme defaults to system; explicit light/dark choice persists in `bo-appearance` with atomic `.theme-switching` transition suppression and storage-failure tolerance. Surfaces use 12px radii, controls 6px, and all changed controls need keyboard/reduced-motion checks.
- Keep lightweight 2027 New Year posters and sticker GIFs under `apps/frontend-astro/public/2027/`, while hosting large MP4/MP3 streams under `/static/2027/` (Nginx `/usr/soso/static/2027/`) so git and Astro CI tarballs stay lean and support HTTP byte-range streaming.
- Curated source records in `src/data/news.ts` have permanent IDs used by details, sitemap and RSS. Keep copy plain-Chinese and direct while staying strictly factual: never confuse `publishedAt` with `observedAt`, fabricate publication dates, or attribute product-wide updates to Yuanbo personally (use `personFeatured` to isolate Yuanbo-specific records for profile/spotlight surfaces). Product radar entries remain outbound records; curated record pages use WebPage plus a cited source, not invented NewsArticle authorship.
- News filtering is progressive enhancement: keep all records and source links in static HTML. `q` and `category` URL parameters restore on reload/history traversal. Publication dates, canonical identity, existing anchors, and the fan-maintained disclaimer survive visual changes.
- Keep countdown constants in shared packages when they apply across apps.
- Keep Bo retirement target, canonical retirement cycle, and derived progress baseline in `@mono/const`; apps should not hard-code local retirement dates, progress starts, or expose internal cycle math in UI copy.
- For mockup-driven Astro pages, translate the reference into explicit desktop and mobile layout structures up front. Do not rely on shrinking a desktop composition after implementation.
- Keep sensitive or specific personal role details out of public retirement page copy unless the user explicitly asks to publish them; use visual motifs and generic status language instead.

## UI Quality

- Use existing visual language before inventing new patterns.
- Include loading, empty, and error states when changing user-facing data UI.
- Keep controls keyboard accessible.
- Avoid generic AI-looking visual defaults that do not match the existing app.
