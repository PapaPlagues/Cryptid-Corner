# Cryptid Corner

Cryptid Corner is a social platform for people who enjoy cryptids, folklore,
mysterious creatures, strange stories, and sharing their interests with a
community.

🔗 [Live Demo](https://cryptid-corner.vercel.app/)

## What you can do

- Sign up, log in, or enter using the configured guest account.
- Create a profile, update your bio and avatar, discover people, and follow
  other members.
- Share posts, attach images, comment, and like posts or comments.
- Browse the community feed and view posts from followed members.
- Start conversations, participate in public chats, and send real-time messages
  with optional images.
- Use the responsive interface on desktop and mobile.

## Screenshots

| View | Screenshot file |
| --- | --- |
| Home feed | ![Home Feed](docs/images/home-feed.png) |
| User profile | ![User Profile](docs/images/user-profile.png) |
| Chat interface | ![Chat Interface](docs/images/chat-interface.png) |
| Mobile layout | ![Mobile Layout](docs/images/mobile-layout.png) |

## Technology

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Zustand
- **Backend:** Node.js, TypeScript, Express, Socket.IO
- **Database:** PostgreSQL with Prisma ORM and the `pg` adapter
- **Image storage:** Supabase Storage; server-side image validation uses Sharp
- **UI:** Inter and Oswald fonts, Lucide icons

## Architecture

The Vite client is a React single-page application. It calls the Express API
over HTTP and connects to the same backend service for Socket.IO messaging.
The backend uses Prisma to access PostgreSQL and uses Supabase Storage for
avatars, post images, and message images. Authentication uses a JWT stored in
an HttpOnly cookie.

The application is split into `client/` and `server/`; install dependencies
and run commands from the corresponding directory. Node.js 20.19+, 22.12+, or
24+ is required by the current Prisma toolchain.

## Local development

### 1. Install dependencies

```sh
cd client
npm ci
cd ../server
npm ci
```

### 2. Create local environment files

Copy the templates, then replace the placeholder values:

```sh
# macOS, Linux, or Git Bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

In Windows PowerShell:

```powershell
Copy-Item client\.env.example client\.env
Copy-Item server\.env.example server\.env
```

The client file contains only public Vite settings. Keep database credentials,
JWT secrets, and Supabase server keys in `server/.env` only.

### 3. Configure PostgreSQL and Supabase

Start a local PostgreSQL database and set `DATABASE_URL` in `server/.env`.
Create a Supabase project and set its URL and server-side Storage key there.
The backend needs a key with Storage administration permissions to create and
update its buckets at startup.

Apply the checked-in migrations and generate the Prisma Client from `server/`:

```sh
npx prisma migrate deploy
npx prisma generate
```

### 4. Start the applications

Run each command in its own terminal:

```sh
# Terminal 1
cd server
npm run dev
```

```sh
# Terminal 2
cd client
npm run dev
```

The client uses Vite's default development origin (`http://localhost:5173`);
the server defaults to `http://localhost:3000`. Set `CLIENT_URI` and
`SERVER_URI` in `server/.env` to these origins. Local server startup also
requires `SOCKET_ADMIN_USERNAME` and `SOCKET_ADMIN_PASSWORD` for the
development-only Socket.IO Admin UI.

## Environment variables

The complete variable lists and safe placeholders are in
[`client/.env.example`](client/.env.example) and
[`server/.env.example`](server/.env.example).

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

Vite variables are included in browser code and must never contain secrets.
Use origins without paths or trailing slashes. The backend removes trailing
slashes from `CLIENT_URI` and `SERVER_URI` before matching request origins.

## Database and image storage

Prisma schema and migrations are in `server/src/db/prisma/`. Use
`npx prisma migrate deploy` to apply committed migrations and
`npx prisma generate` to generate the client. Do not use `migrate dev` or
`db push` against the production database.

At startup, the backend creates or updates three Supabase Storage buckets:

- `avatars` and `posts` are public-read.
- `messages` is private; the backend signs message-image URLs only after
  checking chat access.

The backend validates image contents and accepts JPEG, PNG, GIF, or WebP up to
250 KB. Do not make the `messages` bucket public or expose `SUPABASE_KEY` to
the client.

## Deployment

The repository is prepared for **Vercel** (client), **Render** (server),
**Neon** (PostgreSQL), and **Supabase** (image storage).

### Neon

Create a PostgreSQL database and set its direct, non-pooled connection URL as
Render's `DATABASE_URL`. The runtime and Prisma CLI currently use this same
variable. Applying migrations creates the schema; it does not copy data from
your local database.

### Render backend

Create a Node Web Service with the project root set to `server`:

| Setting | Value |
| --- | --- |
| Build command | `npm ci --include=dev && npx prisma generate && npm run build` |
| Start command | `npm start` |
| Pre-deploy command, when available | `npx prisma migrate deploy` |

Set the server variables listed above in the Render dashboard. Render supplies
`PORT`; the server binds to `0.0.0.0`. Use a persistent Web Service for
Socket.IO rather than a serverless function. The application uses Socket.IO's
in-memory adapter, so deploy one backend instance unless shared room support is
configured separately. If your Render plan does not offer a pre-deploy
command, run `npx prisma migrate deploy` from the Render Shell before starting
the release that contains new migrations.

### Vercel frontend

Create a Vercel project with the root directory set to `client`:

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Output directory | `dist` |

Set `VITE_API_URI` to the Render backend origin. Set `VITE_SERVER_URI` to the
same origin if configuring Socket.IO separately. The existing
[`client/vercel.json`](client/vercel.json) rewrite sends React Router paths to
`index.html`. Redeploy Vercel after changing these build-time variables.

### Supabase and cross-origin settings

Set `SUPABASE_URL` and a server-only `SUPABASE_KEY` with Storage administration
permissions in Render. The backend provisions and configures the buckets on
startup; verify `messages` remains private.

In Render, set `CLIENT_URI` to the deployed Vercel origin and `SERVER_URI` to
the Render service origin. These origins are used by HTTP CORS, state-changing
request checks, and Socket.IO. Both HTTP and Socket.IO allow credentials.

Vercel's default domain and Render's default domain are cross-site. For those
domains set `COOKIE_SAME_SITE=none`; production mode sets the cookie's
`Secure` attribute. Browser third-party-cookie restrictions can still affect
cross-site cookies. Custom frontend and API domains under the same registrable
domain (for example, `app.example.com` and `api.example.com`) are preferable
and can use `COOKIE_SAME_SITE=lax`.

### Deployment checklist

1. Create the Neon database and configure Render's `DATABASE_URL`.
2. Configure Supabase and the server-only Storage key in Render.
3. Configure Render's required server variables, origins, and cookie policy.
4. Apply migrations with `npx prisma migrate deploy` before the backend uses
   the production database.
5. Deploy the Render Web Service using the commands above.
6. Configure Vercel's client root and `VITE_API_URI` (and optional
   `VITE_SERVER_URI`), then deploy.
7. Test signup/login/logout, guest login, image uploads, private chat image
   access, and real-time messages against the deployed services.

## Credits and license

Cryptid Corner is distributed under the MIT License; see [`LICENSE`](LICENSE).
The interface uses Inter and Oswald through Fontsource and icons from
Lucide. Third-party packages remain under their respective licenses.
