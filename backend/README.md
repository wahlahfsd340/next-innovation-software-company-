# Next Innovations: backend API
Express + TypeScript + MongoDB. Base path `/api/v1`. Matches the frontend contract (envelope, DTO names, tags).

## Run locally
```
docker compose up -d mongo          # from the repo root, or use your own MongoDB
npm install
cp .env.example .env                # set JWT_SECRET (32+ chars) and NEXT_REVALIDATE_SECRET
ADMIN_EMAIL=you@example.com ADMIN_NAME="You" ADMIN_PASSWORD='Strong-Pass-123' npm run create-admin
npm run seed                        # optional: neutral starter pages, services, FAQs and menus
npm run dev
```
Checks: `npm run typecheck`, `npm test`, `npm run build`.

## Auth
HttpOnly `session` cookie (8h) + CSRF double-submit. Send `x-csrf-token` (from the login response or `GET /auth/csrf`) on every POST/PUT/PATCH/DELETE under `/auth` and `/admin`; use `credentials: "include"`. Production needs the site and API on one parent domain (`COOKIE_DOMAIN`).

## Content model
Draft/publish: edits change draft fields only; `POST /admin/<resource>/:id/publish` copies them to a live snapshot, then calls the frontend revalidate hook. The response includes `revalidated: false` if that call failed (show "Published; refresh pending").

Resources (CRUD + publish/unpublish): `pages`, `services`, `projects`, `posts` (blog), `team`, `testimonials`, `faqs`.
Also: `media`, `navigation` (draft/publish), `settings` (live on save), `leads`, `users`, `dashboard`, `activity`.
Image blocks store a media id; the public detail endpoints resolve them to `data.media`.

## Public endpoints (no auth)
`GET /public/settings`, `/public/navigation?placement=header|footer`, `/public/{pages,services,projects,posts,team,testimonials,faqs}` (list; supports `page`, `limit`, `sort`, `order`, `q`, plus `category` and `featured` where relevant), `/public/{pages,services,projects,posts}/:slug`, `POST /public/leads` (rate limited, honeypot field `website`).
Health: `GET /health`, `GET /ready`.

## Deploy
`Dockerfile` builds a production image. Local-disk uploads are for development or a single server with a persistent volume; use an S3-compatible provider for multiple instances (not implemented).

## Known gaps
No password reset by email (needs SMTP), no OpenAPI/Postman files, no S3/Cloudinary, no slug redirects, `?lang=` is accepted but content is single-language, tests cover RBAC and schema validation only (no database integration tests).
