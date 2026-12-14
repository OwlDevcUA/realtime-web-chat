# Realtime Web Chat

A full-stack chat application with rooms, real-time messaging over WebSockets and token-based authentication (a short-lived JWT access token plus a refresh token stored in an httpOnly cookie).

**Live demo:** ---


## Features

### Done

- Registration and login
- Email account activation (can be switched off for demos, see [Email](#email))
- Session handling with short-lived access tokens and revocable refresh tokens; the session survives a page reload
- Profile settings: change name, email and password
- Shared general chat and user-created rooms
- Real-time message delivery over WebSockets
- Client state in a Redux Toolkit store

### Planned

- [ ] Forgot password: reset through a one-time emailed link
- [ ] Production-ready email delivery (currently SMTP only, switched off in demo mode)
- [ ] Chat quality-of-life improvements (e.g. typing indicators, unread markers, messages grouped by day)
- [ ] Profile customisation (avatars and more)
- [ ] Voice messages
- [ ] AI transcription (speech-to-text) for voice messages

## Tech stack

**Frontend**

- Next.js 16, React 18, TypeScript
- Redux Toolkit and React Redux for client state
- Axios for HTTP requests
- TanStack Query
- SCSS, clsx and classnames
- date-fns for date formatting
- sonner for toast notifications

**Backend**

- Node.js, Express 5, TypeScript (run with `tsx`)
- PostgreSQL with Sequelize 6 (`pg`)
- `ws` for WebSockets
- `jsonwebtoken` and `bcrypt` for authentication
- Nodemailer for email
- `cookie-parser`, `cors`, `dotenv`, `uuid`

**Infrastructure**

- Docker Compose (PostgreSQL 16, backend and frontend services)

The frontend was started as a plain React app and later ported to Next.js.

## How authentication works

1. Passwords are hashed with bcrypt. A new account has an activation token, and login is refused until it is cleared.
2. On login the server issues two JWTs:
   - an **access token** (15 minutes), sent in the `Authorization: Bearer ...` header and kept in memory on the client;
   - a **refresh token** (30 days), set as an `httpOnly` cookie and stored in the database, so it can be revoked.
3. Protected routes pass through an auth middleware that verifies the access token. The user's identity comes from the token, never from the request body.
4. When the page loads, the frontend calls `/refresh`. If the cookie is valid, the server returns the user and a new token pair (the refresh token is rotated) and the session is restored.
5. Logout clears the cookie and deletes the stored refresh token.

## Getting started

### Prerequisites

- Node.js 20 or newer and npm
- Docker (for PostgreSQL)

### 1. Environment variables

Create `.env` in the project root. Docker Compose reads it:

```env
DB_USER=
DB_PASSWORD=
DB_NAME=
DB_PORT=5432
BACKEND_PORT=5000
FRONTEND_PORT=3000
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Create `backend/.env`:

```env
PORT=5000
CLIENT_URL=http://localhost:3000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=
DB_USER=
DB_PASSWORD=

JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=

SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=

# Demo mode: activate new accounts immediately, send no emails
SKIP_EMAIL=true
```

Generate the two JWT secrets (they must be different from each other):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

`DB_USER`, `DB_NAME` and `DB_PASSWORD` must be the same in both files. PostgreSQL applies them only the first time the database volume is created. If you change them later, recreate the volume with `docker compose down -v` (this deletes the data).

### 2. Run it

```bash
# start PostgreSQL
docker compose up -d chat-db

# backend (http://localhost:5000)
cd backend
npm install
npm start

# frontend (http://localhost:3000), in a second terminal
cd frontend
npm install
npm run dev
```

The database tables are created automatically on the first backend start.

To run everything in Docker instead: `docker compose up --build`.

## Email

Account activation emails are sent with Nodemailer over SMTP. Many corporate networks and free hosting plans block outbound SMTP, so the project has a demo mode: with `SKIP_EMAIL=true` new accounts are activated immediately and no email is sent.

For real delivery, fill in the `SMTP_*` variables and set `SKIP_EMAIL=false`. With Gmail, use an app password, and never commit `.env` files.

## Project structure

```
backend/
  src/
    controllers/   request handlers
    exceptions/    ApiError
    middlewares/   auth, error handling
    modules/       Sequelize models and associations
    routers/       route definitions
    services/      business logic (users, tokens, rooms, messages, email)
    types/
    utils/         database connection
    index.ts       Express app and WebSocket server
frontend/
  src/
    app/          Next.js App Router (pages, layouts, routes)
    assets/       static media and styles
    components/   reusable UI components
    features/     domain modules (auth, chat/rooms, etc.)
    hooks/        custom React hooks
    lib/          API / WebSocket clients and helpers
    providers/    context / store / query providers
    services/     HTTP / API request wrappers
    store/        Redux Toolkit state management
    types/        TypeScript types and interfaces
```

## Known limitations

- WebSocket connections are not authenticated. Room messages are routed by the room id the client announces.
- Any logged-in user who knows a room id can rename or delete the room (there is no owner check yet).
- There is no membership check when reading or posting messages in a room.
- The frontend does not yet refresh an expired access token automatically after a 401 response. Reloading the page restores the session.