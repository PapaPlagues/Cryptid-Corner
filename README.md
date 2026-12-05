# Cryptid Corner

A full-stack social platform for people who love cryptids, folklore, and the unexplained. Share posts, follow other members, and chat in real time.

**[Live Demo](https://cryptid-corner.vercel.app/)** · Use the guest login on the sign-in page to explore without creating an account.

> The backend is hosted on Render, so if the app has been idle the first request can take up to a minute to wake up. After that it runs normally.

![Home feed](docs/images/home-feed.png)
![Login Page](docs/images/login-page.png)

| Profile | Real-time chat | Mobile |
| --- | --- | --- |
| ![User profile](docs/images/user-profile.png) | ![Chat interface](docs/images/chat-interface.png) | ![Mobile layout](docs/images/mobile-layout.png) |

## Features

- **Accounts:** sign up, log in, or use the guest account. Edit your bio and avatar.
- **Social:** follow other members, discover people, and browse the community feed or a feed of the people you follow.
- **Posts:** create posts with image attachments, comment, and like posts and comments.
- **Real-time chat:** one-to-one conversations and public chats over WebSockets, with optional image attachments.
- **Responsive:** designed for both desktop and mobile.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router, Zustand |
| Backend | Node.js, TypeScript, Express, Socket.IO |
| Database | PostgreSQL with Prisma ORM |
| Storage | Supabase Storage, with server-side image validation using Sharp |
| Hosting | Vercel (client), Render (server), Neon (database), Supabase (images) |

## Technical highlights

- **Real-time messaging:** Socket.IO runs alongside the Express API on the same backend service, handling live delivery for both private and public chats.
- **Private image access:** message images live in a private storage bucket. The server checks that the requester belongs to the chat before issuing a signed URL, so attachments can't be accessed by guessing links.
- **Cookie-based authentication:** JWTs are stored in HttpOnly cookies, preventing client-side JavaScript from directly accessing the token. State-changing requests are protected by origin validation, with matching CORS and Socket.IO origin restrictions.
- **Upload validation:** the server inspects actual image contents (JPEG, PNG, GIF, or WebP, up to 250 KB) rather than trusting file extensions.
- **Schema management:** the relational model is defined in Prisma and changes are tracked as committed migrations.

## Architecture

```
┌──────────────────┐       HTTP / WebSocket       ┌──────────────────┐
│                  │ ◀──────────────────────────▶│                  │
│   React Client   │                              │  Express Server  │
│     (Vercel)     │                              │    + Socket.IO   │
│                  │                              │     (Render)     │
└──────────────────┘                              └────────┬─────────┘
                                                           │
                                              ┌────────────┴────────────┐
                                              │                         │
                                              ▼                         ▼
                                     ┌────────────────┐       ┌────────────────┐
                                     │  PostgreSQL    │       │ Supabase       │
                                     │    (Neon)      │       │ Storage        │
                                     └────────────────┘       └────────────────┘
```

The client and server live in separate folders:

```
client/       React single-page app (Vite)
server/       Express API, Socket.IO, Prisma schema and migrations
docs/         Deployment guide and screenshots
```

## Run it locally

**Requirements:** Node.js 20.19+, 22.12+, or 24+ (required by Prisma), a local PostgreSQL database, and a Supabase project for image storage.

```sh
# Install frontend dependencies
cd client
npm ci

# Install backend dependencies
cd ../server
npm ci

# 2. Create env files, then fill in the placeholder values
cp client/.env.example client/.env
cp server/.env.example server/.env

# 3. Set up the database (run from server/)
npx prisma migrate deploy
npx prisma generate

# 4. Start both apps, each in its own terminal
cd server && npm run dev    # http://localhost:3000
cd client && npm run dev    # http://localhost:5173
```

Notes:

- Set `CLIENT_URI` and `SERVER_URI` in `server/.env` to the two local origins above.
- Local startup also requires `SOCKET_ADMIN_USERNAME` and `SOCKET_ADMIN_PASSWORD` for the development-only Socket.IO Admin UI.
- The Supabase key must have Storage administration permissions, because the server creates its buckets at startup.
- On Windows PowerShell, copy the env files with `Copy-Item client\.env.example client\.env`.

Every environment variable is documented in the [configuration and deployment guide](docs/DEPLOYMENT.md#environment-variables).

## Deployment

The app is deployed across Vercel, Render, Neon, and Supabase. Step-by-step settings, environment variables, and a deployment checklist are in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Known limitations and next steps

- **Single backend instance:** Socket.IO uses its in-memory adapter, so the backend currently runs as one instance. Scaling out would mean adding a shared adapter such as Redis.
- **Cross-site cookies:** the default Vercel and Render domains are cross-site, so authentication relies on `SameSite=None` cookies, which some browsers restrict. Moving the client and API onto custom domains under one registrable domain would allow stricter cookie settings.
- **Image size:** uploads are capped at 250 KB to keep storage and bandwidth small.

## License and credits

Released under the [MIT License](LICENSE). Uses Inter and Oswald via Fontsource and icons from Lucide.
