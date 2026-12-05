# Configuration and Deployment

This guide covers environment variables, database and image storage, and deploying Cryptid Corner to Vercel (client), Render (server), Neon (PostgreSQL), and Supabase (image storage).

## Environment variables

Complete lists with safe placeholders are in [`client/.env.example`](../client/.env.example) and [`server/.env.example`](../server/.env.example).

| Variable | Where | Purpose |
| --- | --- | --- |
| `VITE_API_URI` | Vercel/client | Backend origin used for HTTP requests. |
| `VITE_SERVER_URI` | Vercel/client, optional | Socket.IO origin; falls back to `VITE_API_URI`. |
| `DATABASE_URL` | Server | PostgreSQL connection for runtime and Prisma CLI. |
| `JWT_SECRET` | Server | Signs and verifies authentication tokens. |
| `SUPABASE_URL`, `SUPABASE_KEY` | Server | Supabase project and server-only Storage key. |
| `GUEST_USERNAME`, `GUEST_PASSWORD` | Server | Credentials used to seed the guest account. |
| `CLIENT_URI`, `SERVER_URI` | Server | Exact frontend and backend origins allowed by CORS and Socket.IO. |
| `NODE_ENV` | Server | Set to `production` on Render for production behavior and secure cookies. |
| `COOKIE_SAME_SITE` | Server, optional | Cookie policy: `lax` by default; `none` is available for cross-site hosting. |
| `PORT` | Server | Render supplies this in production; locally the server defaults to `3000`. |
| `SUPABASE_DEFAULT_GROUP_CHAT_AVATAR` | Server, optional | URL for the default public-chat avatar. |
| `SOCKET_ADMIN_USERNAME`, `SOCKET_ADMIN_PASSWORD` | Server, local development | Credentials for the development-only Socket.IO Admin UI. |

Vite variables are included in browser code and must never contain secrets. Use origins without paths or trailing slashes. The backend removes trailing slashes from `CLIENT_URI` and `SERVER_URI` before matching request origins.

## Database and image storage

The Prisma schema and migrations are in `server/src/db/prisma/`. Use `npx prisma migrate deploy` to apply committed migrations and `npx prisma generate` to generate the client. Do not use `migrate dev` or `db push` against the production database.

At startup, the backend creates or updates three Supabase Storage buckets:

- `avatars` and `posts` are public-read.
- `messages` is private; the backend signs message-image URLs only after checking chat access.

The backend validates image contents and accepts JPEG, PNG, GIF, or WebP up to 250 KB. Do not make the `messages` bucket public or expose `SUPABASE_KEY` to the client.

## Deployment

### Neon

Create a PostgreSQL database and set its direct, non-pooled connection URL as Render's `DATABASE_URL`. The runtime and Prisma CLI currently use this same variable. Applying migrations creates the schema; it does not copy data from your local database.

### Render backend

Create a Node Web Service with the project root set to `server`:

| Setting | Value |
| --- | --- |
| Build command | `npm ci --include=dev && npx prisma generate && npm run build` |
| Start command | `npm start` |
| Pre-deploy command, when available | `npx prisma migrate deploy` |

Set the server variables listed above in the Render dashboard. Render supplies `PORT`; the server binds to `0.0.0.0`. Use a persistent Web Service for Socket.IO rather than a serverless function. The application uses Socket.IO's in-memory adapter, so deploy one backend instance unless shared room support is configured separately. If your Render plan does not offer a pre-deploy command, run `npx prisma migrate deploy` from the Render Shell before starting the release that contains new migrations.

### Vercel frontend

Create a Vercel project with the root directory set to `client`:

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Output directory | `dist` |

Set `VITE_API_URI` to the Render backend origin. Set `VITE_SERVER_URI` to the same origin if configuring Socket.IO separately. The existing [`client/vercel.json`](../client/vercel.json) rewrite sends React Router paths to `index.html`. Redeploy Vercel after changing these build-time variables.

### Supabase and cross-origin settings

Set `SUPABASE_URL` and a server-only `SUPABASE_KEY` with Storage administration permissions in Render. The backend provisions and configures the buckets on startup; verify `messages` remains private.

In Render, set `CLIENT_URI` to the deployed Vercel origin and `SERVER_URI` to the Render service origin. These origins are used by HTTP CORS, state-changing request checks, and Socket.IO. Both HTTP and Socket.IO allow credentials.

Vercel's default domain and Render's default domain are cross-site. For those domains set `COOKIE_SAME_SITE=none`; production mode sets the cookie's `Secure` attribute. Browser third-party-cookie restrictions can still affect cross-site cookies. Custom frontend and API domains under the same registrable domain (for example, `app.example.com` and `api.example.com`) are preferable and can use `COOKIE_SAME_SITE=lax`.

## Deployment checklist

1. Create the Neon database and configure Render's `DATABASE_URL`.
2. Configure Supabase and the server-only Storage key in Render.
3. Configure Render's required server variables, origins, and cookie policy.
4. Apply migrations with `npx prisma migrate deploy` before the backend uses the production database.
5. Deploy the Render Web Service using the commands above.
6. Configure Vercel's client root and `VITE_API_URI` (and optional `VITE_SERVER_URI`), then deploy.
7. Test signup/login/logout, guest login, image uploads, private chat image access, and real-time messages against the deployed services.
