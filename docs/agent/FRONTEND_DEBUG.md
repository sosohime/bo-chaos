# Agent Frontend Debug Workflow

Use this when changing or debugging admin, Astro, or browser-rendered UI.

## Preferred Flow

1. Identify the app with `docs/agent/ROUTING.md`.
2. Start the relevant dev server.
3. Open the local URL with Browser Use when available.
4. Check rendered state, console errors, network failures, and responsive layout.
5. If the verification needs to be repeated, write a small Playwright script.

Local frontend debugging is autonomous work. Do not ask the user before starting/stopping local dev servers, checking ports, opening `localhost` / `127.0.0.1`, reading console logs, taking screenshots, or running local `curl -I` checks.

## Local Targets

| App        | Command                               | URL                               |
| ---------- | ------------------------------------- | --------------------------------- |
| Admin Next | `pnpm -C apps/front-next-admin dev`   | `http://localhost:3001/rpg/admin` |
| Astro      | `pnpm -C apps/frontend-astro dev`     | `http://localhost:4321`           |
| Backend    | `pnpm -C apps/backend-nest start:dev` | `http://localhost:3000`           |

## Astro Static Data

- `/` and `/bo` render Lighthouse activity links from `apps/frontend-astro/src/data/lighthouse-activities.json`.
- The Astro deploy job uploads `dist/` to server path `retire`, so `public/foo.png` is served as `/retire/foo.png` online. Do not put files under `public/retire/`; use `sitePath('/foo.png')` in source.
- Refresh the data with `pnpm update:lighthouse-news` before build-only checks when the task touches the news/activity section.
- The refresh script only performs public read requests to Tencent Cloud and should not submit forms or call console APIs.
- The refresh script retries transient Lighthouse page fetch failures up to three times before leaving the existing JSON untouched.
- The refresh script should prioritize product capability signals such as AI Agent, one-click deployment, public beta, product experience, and best practices over generic pricing promotions.
- The refresh script must leave the JSON and its `updatedAt` unchanged when the selected activity items have not changed; page and sitemap freshness signals derive from that timestamp.
- Astro dev/preview responses set `Cache-Control: no-store` to avoid stale Vite chunks in external Chrome during iterative UI work.

## Bo Editorial Verification

- Local routes: `/`, `/bo/`, `/bofans/`, `/yuanbo/`, `/fans/`, `/bo/codex-pet/`, `/bo/boge-skill/`, `/news/lighthouse-loopforge-quickstart/`, `/rss.xml`. Production links and canonicals stay under `/retire`, except the homepage at `/`.
- Confirm global `TencentSans` W3 and W7 chunked stylesheets (`/retire/fonts/tencentsans-w3/result.css`, `/retire/fonts/tencentsans-w7/result.css`) and their WOFF2 slices return HTTP 200.
- Run `pnpm exec vitest run apps/frontend-astro/src/lib/retirement.test.ts apps/frontend-astro/src/data/news.test.ts` for UTC+8 rollover, leap-year milestones, terminal countdown/progress states, stable source IDs, and RSS date/escaping contracts.
- Check news category/search intersection, no-results reset, URL reload/back/forward, and readable static content without JavaScript.
- Check second-resolution countdown, instant copy success/failure, manual-copy fallback, focus entry/exit via button and Escape, inert background restoration and visibility-resume behavior.
- Inspect 390px and 1440px layouts in both themes; include 320px and tablet overflow checks. Theme selection must switch atomically without color-transition flash and survive navigation without changing system settings.
- Parse generated JSON-LD, preserve the shared Person ID, verify old and new canonical links, and ensure RSS item count/source dates match the source model. Concept images are not evidence and should be described as illustrations.

## Admin Production API Hazard

`apps/front-next-admin/next.config.ts` currently rewrites `/api/:path*` to:

`https://yuanbo.online/rpg/bofans/:path*`

Because of this:

- Do not perform admin UI actions that create, update, approve, reject, upload, or delete real data unless the user explicitly approves.
- Read-only page loading and screenshot checks are okay.
- For write-flow testing, prefer mocking, a local backend rewrite, or a test environment in a separate approved change.

## Image-Heavy Admin Pages

- Prefer backend pagination and browser-native image lazy loading for review queues before adding heavier virtualized table dependencies.
- Verify page controls and loading/empty states without approving or rejecting production data.

## Browser Use Checklist

- Navigate to the relevant route.
- Wait for the page to settle.
- Inspect visible UI state and console.
- Capture a screenshot when visual layout matters.
- Try keyboard navigation for changed controls.
- Report anything blocked by auth or production API safety.
- Keep dev servers under agent control and stop any server started for verification before finishing, unless the user explicitly wants it left running.
- Use Browser Use / the in-app browser for localhost visual checks when available. Do not jump to external Chrome/headless screenshots unless Browser Use is unavailable or the user explicitly approves a fallback.
- If Astro dev serves stale markup or styles after a component rewrite, restart the Astro dev server before diagnosing the rendered page. Record the restart and stale-state evidence in the task record.

## Mockup-Driven Responsive Checks

Use this when implementing an Image2/Figma/reference design that includes separate desktop and mobile compositions:

- Before coding, record desktop and mobile acceptance boundaries in the task record.
- Treat desktop and mobile as first-class layouts that share content, not as one layout squeezed with late media-query fixes.
- Verify that the desktop view and mobile/narrow view both match the selected reference direction in structure, hierarchy, and content order before visual polish.
- Do not mark the task complete if either target viewport has obvious overflow, clipped titles, missing primary actions, or modules that fall out of the intended order.
- If Browser Use cannot resize to the needed viewport, state that limitation in the task record and use a user-adjusted browser width or an explicitly approved fallback.

## Visual Fast Lane Checklist

Use this checklist for repeated visual micro-iterations on one page or component:

- Record the current route and viewport class, such as mobile, iPad, desktop, or the exact browser size when known.
- Name the target region being changed and the frozen regions that must not change.
- Keep text semantics and interactive behavior stable unless the user explicitly asks otherwise.
- Check console after each local reload.
- Use screenshots or DOM checks when alignment, overflow, copied text, or responsive behavior matters.
- Defer full build and `pnpm agent:lint` until the user accepts the visual result, scope changes, or the turn ends.

Exit Visual Fast Lane if the change touches behavior, data fetching, routing, cache settings, package/config files, copy logic, shared components, or multiple apps.

## Playwright Pattern

Use Playwright when the workflow should be repeatable:

- Wait for `networkidle` before DOM inspection on dynamic pages.
- Discover selectors from rendered output before acting.
- Prefer role/text selectors when possible.
- Keep scripts focused on the changed behavior.
- Close browsers and stop servers after verification.
