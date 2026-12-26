# Agent Architecture Map

This is the L2 architecture map for `bo-chaos`. Use it after `AGENTS.md` and before reading source files.

## System Shape

`bo-chaos` is a pnpm workspace with multiple TypeScript apps and shared packages:

- `apps/backend-nest`: NestJS backend. Owns API controllers, auth guard, centralized upload handling, Prisma access, and bofans business modules.
- `apps/front-next-admin`: Next.js admin UI. Owns admin login and photo review workflows.
- `apps/miniapp-taro`: Taro mini app. Owns WeChat user flows, photo browsing/uploading, voting, kowtow, and profile pages.
- `apps/frontend-astro`: Astro public site. Owns retirement countdown pages.
- `apps/bo-retire-vsc-extension`: VS Code extension for retirement countdown.
- `packages/prisma-client`: Prisma schema, generated client output, and migrations.
- `packages/const`: shared constants such as bofans photo status.
- `packages/utils`: shared utility functions and tests.
- `packages/types`: shared API DTO declarations used by backend, admin, and miniapp. Frontend apps should not import Prisma model types directly.
- `packages/ui`: shared shadcn-style React UI primitives.

## Backend Boundaries

Backend modules live under `apps/backend-nest/src/bofans/`.

- `auth`: WeChat login, JWT creation, auth guard.
- `users`: user profile APIs.
- `photo`: photo list/get/upload/vote/review operations.
- `category`: `PhotoCategory` CRUD used by review and upload flows.
- `kowtow`: kowtow behavior and daily stats.
- `global`: global stats endpoints.
- `bo`: lightweight Bo experience endpoints such as the daily inspiration card.

Use `PrismaService` from `apps/backend-nest/src/library/prisma.service.ts` for database access. Keep controller methods thin and put query/update logic in services.

## Frontend Boundaries

Admin UI:

- Pages live under `apps/front-next-admin/src/app/`.
- API wrappers live under `apps/front-next-admin/src/api/bofans/`.
- Shared fetch logic lives in `apps/front-next-admin/src/lib/api-client.ts`.
- UI primitives live in `apps/front-next-admin/src/components/ui/`.

Mini app:

- Pages live under `apps/miniapp-taro/src/pages/`.
- API wrappers live under `apps/miniapp-taro/src/api/`.
- Request/auth retry logic lives in `apps/miniapp-taro/src/lib/request.ts`.
- Upload history should use paginated photo APIs so old images are not loaded into the page all at once.

Astro:

- Pages live under `apps/frontend-astro/src/pages/`.
- React islands live under `apps/frontend-astro/src/components/`.
- `src/layouts/Layout.astro` globally loads self-hosted `TencentSans` W3/W7 chunked WOFF2 webfonts from `public/fonts/tencentsans-w3/` and `public/fonts/tencentsans-w7/` via `sitePath()`.
- `src/components/editorial/` and `src/styles/editorial.css` own the shared Tencent Blue (`#0052D9`) shell for Bo news (`/`), retirement (`/bo/`), the BoFans playground hub (`/bofans/`), Yuanbo profile (`/yuanbo/`), record details (`/news/[slug]/`), and community pages (`/fans/`, `/bo/codex-pet/`, `/bo/boge-skill/`). Interactions are small Astro browser scripts; these pages do not hydrate React.
- `src/data/news.ts` combines permanent curated records (with plain-Chinese `highlights` takeaways, prose, and `personFeatured` flags) with the public Lighthouse snapshot and product-radar observations. It feeds the homepage spotlight/wire, news explorer, `/news/[slug]`, profile records, RSS and sitemap. Volatile product links stay outbound and never create disposable indexed detail pages.
- `src/lib/retirement.ts` owns pure countdown/progress calculations; `RetirementClock.astro` reads shared calendar constants, pins them to UTC+8 and pauses second-resolution updates while hidden.

## Data Flow

- WeChat mini app logs in through backend auth and stores a JWT token locally.
- Mini app calls backend under `https://yuanbo.online/rpg/bofans` in production.
- Admin uses `/api` locally by default; `BOFANS_API_BASE_URL` controls the backend rewrite target and should point to local backend during development.
- Backend reads/writes PostgreSQL through Prisma.
- Photo uploads are processed in memory with `multer`, image metadata is read with `sharp`, then uploaded using an OSS token.

## Change Guidance

- API behavior changes usually touch backend controller/service, shared DTOs in `packages/types`, frontend API wrappers, and `docs/agent/ROUTING.md`.
- Schema changes touch Prisma schema, generated client workflow, backend services, shared DTOs, frontend type use, and `docs/agent/DATA_MODEL.md`.
- UI changes should follow the existing component library and the frontend debug workflow.

## Independent group notebook

The miniapp at `apps/group-rank-miniapp` uses the standalone Nest entry in `apps/backend-nest/src/group-rank/main.ts` and a separate database. A verified WeChat group determines the current space; the shared card only suggests a board to open. Score and recommendation boards share this entry, directory, and management flow. Recommendation writes use their own endpoints and store one vote per model and group member. See `openspec/specs/group-ranking/spec.md` and `deploy/group-rank/README.md`.

The standalone readiness check requires the board activity timestamp, share source and recommendation note columns before accepting traffic. The group directory exposes the optional source locator for a board created from a forwarded card. The client resolves that locator only against the destination directory; score reads still require the board to belong to the verified group.

The directory reads score and recommendation summaries in the same current-group transaction. Recommendation summaries use one group-scoped aggregate query for all recommendation boards. Individual recommenders remain in the board detail response.

The recommendation detail flow confirms each model separately. The existing recommendation endpoint accepts an optional usage note, applies group text review, and stores the note on that member's vote. The client shows notes in the group's recommender sheet.

The note edit endpoint reviews the new text, then updates the existing group member's vote under the board lock. The update guards against a withdrawal or a different note edit occurring during review.

The server orders the group directory by board activity time. The client uses that order for page numbers and captures it when opening the reader. Returning to the directory refreshes the order from the server.

A mandatory update can retain a short-lived board locator. On restart the client obtains fresh group proof and matches the locator against the verified directory. The score edit endpoints update an existing record by revision, and aggregation is recalculated from the remaining valid records.

Verified group members can create proxy scores. Pending history and edits are available to each recorder for their own entries. Group members claim proxy records directly. One board transaction validates group membership and the per-period single-entry rule, then transfers the original scores, times and recorder attribution to the member. The same member can retry the claim without duplicating records.

The report review process sits behind its own Nginx HTTPS host and listens on loopback. GitHub OAuth establishes an identity, and repository membership is the intersection of valid contributors and current write-enabled collaborators. Local role grants govern review and account management, and changes are recorded in the isolated GroupRank database. Review actions share the board row lock with group submissions. The miniapp Nest module exposes the group-member report endpoint.
