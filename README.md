# Cryptid Corner

A community for cryptids, folklore, legends, and the unexplained.

## Local development

Install dependencies in both `client` and `server`, then start each app in its
own terminal with `npm run dev`.

Configure the backend in `server/.env`:

- `DATABASE_URL`
- `JWT_SECRET`
- `SUPABASE_URL`
- `SUPABASE_KEY` (server-only key with Storage admin permissions)
- `GUEST_USERNAME` and `GUEST_PASSWORD`
- `CLIENT_URI` and `SERVER_URI` (origins, without a trailing slash)
- Optional: `PORT`, `COOKIE_SAME_SITE`, and
  `SUPABASE_DEFAULT_GROUP_CHAT_AVATAR`. `SOCKET_ADMIN_USERNAME` and
  `SOCKET_ADMIN_PASSWORD` are only needed for the development Socket.IO Admin UI.

Configure the frontend in `client/.env`:

- `VITE_API_URI` (backend origin, without a trailing slash)
- Optional: `VITE_SERVER_URI` if Socket.IO uses a different origin

Never put `SUPABASE_KEY`, `JWT_SECRET`, or other server secrets in a `VITE_`
variable. The guest username is reserved for the seeded guest account. If it is
already used by a regular account, choose a different `GUEST_USERNAME`.

## Database and image storage

Before starting the backend against a new database, apply the migrations and
regenerate Prisma Client from the `server` directory:

```sh
npx prisma migrate deploy
npx prisma generate
```

At startup, the backend creates or updates these Supabase Storage buckets:

- `avatars` and `posts`: public image reads
- `messages`: private image reads; chat images are returned as signed URLs only
  after chat access is checked

Images are limited to 250 KB and JPEG, PNG, GIF, or WebP content. The backend
uses the server-only Supabase key to manage buckets and upload files; clients do
not need direct Storage write policies. Do not make the `messages` bucket
public.

## Deployment notes

Set `NODE_ENV=production`, use HTTPS, set a strong `JWT_SECRET`, and configure
`CLIENT_URI`/`SERVER_URI` to the exact deployed origins. Authentication cookies
are HttpOnly, Secure in production, and use `SameSite=Lax`; host the frontend
and API on the same site (including subdomains) for this cookie setting to work.
Set `COOKIE_SAME_SITE=none` for deployments on unrelated domains; this requires
`NODE_ENV=production` and HTTPS. The default is `lax`.

Run `npm run build` in both `server` and `client` before deployment.
State-changing API requests and authenticated socket connections must come from
the configured `CLIENT_URI` or `SERVER_URI` origins.
The Socket.IO Admin UI is disabled when `NODE_ENV=production`.
