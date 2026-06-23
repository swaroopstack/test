# Threadline — Real-Time Chat (Vertical Slice)

A working slice of the full chat-platform PRD: real auth, 1:1 and group
messaging, live delivery over Socket.IO, typing indicators, read receipts,
and online presence — running end to end against a real Postgres database.
Larger features from the PRD (file uploads, reactions, notifications,
admin panel, search) are modeled in the schema but intentionally not
implemented; see **What's stubbed** below.

## What's implemented

- **Auth**: register, login, JWT access tokens (in-memory on the client) +
  rotating httpOnly refresh tokens, logout, bcrypt password hashing, rate
  limiting on auth routes.
- **Users & friends**: search users, send/accept/reject friend requests,
  friend list, remove friend.
- **Conversations**: create direct or group conversations, list a user's
  conversations, fetch one conversation with members.
- **Messages**: send (over socket, with a REST fallback), edit, soft-delete,
  cursor-paginated history.
- **Real-time** (Socket.IO): `message_send`/`message_receive`,
  `typing_start`/`typing_stop` (auto-clears after 3s), `message_seen`,
  `user_online`/`user_offline`, `group_join`/`group_leave`,
  `notification_new` (emitted on friend-request events).
- **Frontend**: login/register, three-panel chat layout (sidebar / thread /
  input), live message thread, typing indicator, presence dots, new-chat
  modal (DM or group), message edit/delete, basic profile settings page.
- **Security baseline**: helmet, CORS with credentials, rate limiting, Zod
  input validation, parameterized queries via Prisma, bcrypt (12 rounds).

## What's stubbed

These exist in the data model (`prisma/schema.prisma`) and in some cases
have a route returning `501 Not Implemented` with a note on what's needed,
but have no working implementation:

| Feature | Where | What's missing |
|---|---|---|
| File/image upload & attachments | `routes/stub.routes.ts` → `/api/upload` | S3-compatible storage credentials + a multer-s3/`@aws-sdk/client-s3` handler |
| Message reactions | `/api/reactions` | Controller + socket event wiring (model exists) |
| Persisted notifications | `/api/notifications` | Controller (currently only live socket pushes exist, nothing is stored) |
| Admin moderation (ban/suspend/delete/reports) | `/api/admin` | Role-check middleware + controllers |
| Cross-entity search (users/messages/groups, filters) | `/api/search` | Query implementation, likely full-text search |
| Forgot/reset password | `/api/auth/forgot-password`, `/reset-password` | Email provider (SES/SendGrid) integration |
| Friend request UI | `services/chatApi.ts` has `fetchFriends`, `fetchIncomingRequests`, `sendFriendRequestApi`, `accept/rejectFriendRequestApi` already wired to working backend routes | No dedicated page/panel calls them yet — the New Chat modal searches all users directly rather than going through a friends list |
| Dark/light theme toggle | — | Only a dark theme is implemented |
| Postman collection, API docs site | — | Not generated this pass |

ShadCN UI and Framer Motion from the original tech list were swapped for
plain Tailwind + a small set of hand-built components, to keep the slice
runnable without pulling in a large component library that would mostly go
unused at this scope.

## Project layout

```
backend/   Express + TypeScript + Prisma + Socket.IO
frontend/  React 19 + TypeScript + Vite + Tailwind + Zustand + React Query
docker-compose.yml   Postgres + backend + frontend, for a one-command local stack
```

## Running locally

### Option A — Docker Compose (recommended)

```bash
cd backend && cp .env.example .env   # edit secrets if you want, defaults work locally
cd ..
docker compose up --build
```

This starts Postgres, runs migrations, and serves the backend on
`:4000` and the frontend on `:5173`.

### Option B — manual

**Backend:**
```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run seed       # creates 3 demo users + a DM + a group, see below
npm run dev         # http://localhost:4000
```

**Frontend** (separate terminal):
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev         # http://localhost:5173
```

### Demo accounts (after `npm run seed`)

| Email | Password |
|---|---|
| alice@example.com | password123 |
| bob@example.com | password123 |
| carol@example.com | password123 |

Alice and Bob already have a DM with a couple of messages; all three are in
a group called "Project Phoenix". Open two browser windows (e.g. one normal,
one incognito) logged in as different users to see real-time delivery,
typing indicators, and presence update live.

## A note on verification

This sandbox has no network access, so `npm install`, `prisma generate`,
and `tsc` could not actually be run here — the code has been written and
manually reviewed carefully (schema field names cross-checked against every
Prisma query, import/export pairs checked, etc.) but **you should run
`npm install` and a build locally before treating this as verified**. If
something doesn't compile, it's most likely a small import or type mismatch
that'll be obvious from the TS compiler error.

## API overview

All endpoints except `/health` and `/api/auth/*` (register/login/refresh)
require `Authorization: Bearer <accessToken>`.

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/logout

GET    /api/users?search=
GET    /api/users/:id
PUT    /api/users/:id

POST   /api/friends/request   { receiverId }
POST   /api/friends/accept    { requestId }
POST   /api/friends/reject    { requestId }
POST   /api/friends/remove    { friendId }
GET    /api/friends/list
GET    /api/friends/requests

POST   /api/chat/create   { type, memberIds, name?, description? }
GET    /api/chat/list
GET    /api/chat/:id

POST   /api/messages          { conversationId, content, replyToId? }
PUT    /api/messages/:id      { content }
DELETE /api/messages/:id
GET    /api/messages/:chatId?cursor=&limit=
```

### Socket.IO events

Connect with `io(url, { auth: { token: accessToken } })`.

| Event | Direction | Payload |
|---|---|---|
| `message_send` | client → server | `{ conversationId, content, replyToId? }`, ack `{ error? }` |
| `message_receive` | server → room | `{ message }` |
| `message_edited` / `message_deleted` | server → room | `{ message }` / `{ messageId, conversationId }` |
| `typing_start` / `typing_stop` | both | `{ conversationId }` out, `{ conversationId, userId }` in |
| `message_seen` | both | `{ conversationId, messageId }` |
| `user_online` / `user_offline` | server → room | `{ userId }` / `{ userId, lastSeenAt }` |
| `group_join` / `group_leave` | both | `{ conversationId }` (in), `{ conversation }` (out, on create) |
| `notification_new` | server → user | `{ type, request }` |

## Extending this

The schema already has tables for `Attachment`, `Reaction`, `Notification`,
and `Report` — adding those features means writing the controller/service
and (for reactions/notifications) a couple of socket events, not a
migration. The admin panel needs one new middleware
(`requireRole("ADMIN")`) plus controllers; the `User.role` field already
exists for this.
