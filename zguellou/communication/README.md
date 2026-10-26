# Communication Service

## 0. Overview

The communication service is the notification and reporting backend for Kharita. It runs an Express HTTP API and a Socket.IO WebSocket server on the same Node process and the same TCP port (7001), shares Postgres with the auth service, and emits admin work signals (`university:new`, `report:new`, etc.) that the frontend reacts to.

---

# Part I — Fundamentals

## 1. WebSocket protocol

WebSocket is a persistent, full-duplex protocol over a single TCP connection.

- **Handshake:** starts as an HTTP request with `Connection: Upgrade` + `Upgrade: websocket`; the server responds `101 Switching Protocols` on success.
- **Frames:** after the handshake, data flows as WebSocket frames (text, binary, or control).
- **Lifecycle:** stays open until either side closes it or the network fails.
- **No persistence:** no message replay, no offline queue.
- **No built-in auth:** must be layered on by the app.
- **No auto-reconnect:** must be implemented or provided by a library.
- **No rooms:** grouping sockets requires app logic or a library.

## 2. Socket.IO vs. raw WebSocket

Socket.IO is a library on top of WebSocket, not the protocol itself. It adds:

- Event-based messaging (`emit` / `on`), not raw frames
- Rooms (`join` / `to`)
- Acknowledgements (per-emit callbacks)
- Middleware (`use`)
- Automatic reconnection with exponential backoff
- Fallback to HTTP long-polling when WebSocket upgrade fails

Two layers:

| Layer         | Responsibility                                                                        |
| ------------- | ------------------------------------------------------------------------------------- |
| **Engine.IO** | Transport selection, upgrade polling → WebSocket, heartbeat (ping/pong), reconnection |
| **Socket.IO** | Events, rooms, acks, middleware                                                       |

---

# Part II — Service architecture

## 3. Server topology: one `http.Server`, two event paths

Express and Socket.IO share one Node `http.Server`. They do not share routing — they listen to different events.

```js
const app = express();
const server = http.createServer(app); // attaches app to 'request'
const io = new Server(server); // attaches to 'upgrade' + wraps 'request'
server.listen(7001);
```

### The two events Node emits

```
server.on('request', (req, res) => {})              // ordinary HTTP — has req/res pair
server.on('upgrade', (req, socket, head) => {})     // protocol switch — raw TCP socket
```

Node picks the event from the request headers **before any routing**:

- **`request`** — no `Upgrade` header. Every `'request'` listener fires. This is where Express's middleware chain lives.
- **`upgrade`** — has `Connection: Upgrade` + `Upgrade: websocket`. Every `'upgrade'` listener fires with a raw socket. There is no `res` object; the listener must take over the socket. Express is not invoked.

### How `new Server(server)` hooks in

1. Registers an `'upgrade'` listener — Engine.IO validates the handshake and, for `/socket.io/*`, upgrades the socket to WebSocket.
2. Prepends a `'request'` listener — for `/socket.io/*` with `transport=polling`, Engine.IO handles the request before Express sees it. Otherwise it delegates to Express.

```
Incoming TCP connection to :7001
        │
        ▼
   Node http.Server
        │
        ├── has Upgrade header? ──yes──▶ 'upgrade'
        │                                   │
        │                                   ▼
        │                             Engine.IO upgrade handler
        │                                   ├── /socket.io/*? → 101 + take over socket
        │                                   └── else → pass through
        │
        └── no Upgrade header ──▶ 'request'
                                    │
                                    ▼
                             Engine.IO request handler
                                    ├── /socket.io/*? → polling handshake
                                    └── else → Express middleware chain
```

### Routing decisions and why Express routing isn't one of them

```
GET  /api/reports                          → Engine.IO: no match → Express
GET  /socket.io/?EIO=4&transport=polling   → Engine.IO: match → handled, Express never runs
GET  /socket.io/?EIO=4&transport=websocket → Node: Upgrade header → 'upgrade' → Engine.IO
```

`app.use('/socket.io', ...)` will never fire — Engine.IO claims the path in the request phase, and WebSocket upgrades never reach Express at all. To intercept Socket.IO traffic, use Engine.IO middleware.

### Why `app.listen()` breaks this

`app.listen(7001)` creates its **own** internal `http.Server`, attaches Express, and listens. Socket.IO is not on that server — no `'upgrade'` listener exists, so upgrade requests are dropped. The client falls back to polling, which hits a `/socket.io/*` path that has no handler. Nothing works.

The service must always use `http.createServer(app)` + `server.listen(port)`.

## 4. Backend structure

```
notif-service/
├── server.js                 # express + http.createServer + initSocket + server.listen
├── socket.js                 # Socket.IO init, handshake middleware, rooms, disconnect helper
├── internal.routes.js        # /internal/* (secret-authenticated)
├── routes/notif.routes.js    # /api/notifications, /api/announcements, /api/admin/counts
├── routes/report.routes.js   # /api/reports
├── controllers/
├── models/
├── middleware/
│   ├── auth.js               # authenticate (JWT), authorize (role), optionalAuthenticate
│   ├── validate.js           # express-validator result handler
│   ├── internalAuth.js       # requireInternalSecret (timing-safe compare)
│   └── rateLimit.js
├── validators/reportSchema.js
├── utils/broadcast.js        # broadcastToAdmins(event, payload)
├── utils/tokens.js           # verifyAccessToken (signature only, no blacklist lookup)
└── jobs/cleanup.js
```

### HTTP middleware order

```
rateLimit → authenticate / optionalAuthenticate → validator → validate → controller
```

- `express-async-errors` is loaded first in `server.js` so async controller rejections reach the error middleware instead of killing the process.
- `authenticate` decodes the JWT and sets `req.user = { id, role }`. **No blacklist query.**
- `optionalAuthenticate` sets `req.user = null` if no `Authorization` header — used for anonymous report submissions.
- Validation errors return `400 { errors: [{ field, message }] }`.
- Business errors return `400/404/409 { error: "..." }`.

Two error shapes by design — the frontend branches on `body.errors` vs `body.error`.

## 5. Socket lifecycle

### Handshake (once per connection)

```js
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  const decoded = verifyAccessToken(token);
  if (!decoded) return next(new Error("unauthorized"));
  socket.data.userId = decoded.id;
  socket.data.role = decoded.role;
  next();
});
```

Signature verification only. No DB lookup. On failure the client receives `connect_error: 'unauthorized'`.

### Room membership

```js
socket.join(`user:${socket.data.userId}`);
if (role === "ADMIN" || role === "SUPERADMIN") socket.join("admins");
else socket.join("users");
```

| Room          | Members                   | Purpose                |
| ------------- | ------------------------- | ---------------------- |
| `user:<uuid>` | All of one user's sockets | Personal notifications |
| `admins`      | Connected admins          | Pending-work signals   |
| `users`       | Connected non-admins      | Announcements          |

Every emit targets a room. Never an individual socket id.

### Force-disconnect

```js
function disconnectUserSockets(userId) {
  io.in(`user:${userId}`).disconnectSockets(true);
}
```

Called by `POST /internal/disconnect/:userId` when the auth service revokes access (logout, password reset, forced change, suspicious-login revoke, account delete).

This is the only mechanism that kills an authenticated socket. The socket never rechecks `exp` after handshake — revocation is event-driven, not time-driven.

### Heartbeat

`pingInterval: 25000`, `pingTimeout: 20000`. Server pings every 25s; no pong within 20s → connection closed. The client reconnects with exponential backoff.

---

# Part III — API surface

## 6. HTTP API (public, JWT)

| Method   | Path                              | Auth     | Purpose                                             |
| -------- | --------------------------------- | -------- | --------------------------------------------------- |
| `GET`    | `/api/notifications`              | JWT      | User's notification list                            |
| `GET`    | `/api/notifications/unread-count` | JWT      | Bell badge count                                    |
| `POST`   | `/api/notifications/:id/read`     | JWT      | Mark one read; emits `notification:read`            |
| `POST`   | `/api/notifications/read-all`     | JWT      | Mark all read; emits `notification:all_read`        |
| `GET`    | `/api/admin/counts`               | ADMIN    | `{ universities, programs, reports }`               |
| `POST`   | `/api/announcements`              | ADMIN    | Insert one row per `role='USER'`, emit to `users`   |
| `POST`   | `/api/reports`                    | optional | Submit report (anonymous or logged in)              |
| `GET`    | `/api/reports?status=`            | ADMIN    | `all` \| `new` \| `in_progress` \| `fixed`          |
| `GET`    | `/api/reports/count`              | ADMIN    | Open report count                                   |
| `POST`   | `/api/reports/:id/claim`          | ADMIN    | Atomic `UPDATE ... WHERE status='new'`; 409 on race |
| `POST`   | `/api/reports/:id/release`        | ADMIN    | Assigned admin only                                 |
| `POST`   | `/api/reports/:id/close`          | ADMIN    | Assigned admin only; triggers email to reporter     |
| `DELETE` | `/api/reports/:id`                | ADMIN    | Hard delete                                         |

Admin work events carry **only `{ id }`**. Clients refetch the full list — payload stays decoupled from schema.

## 7. Internal API (service-to-service)

Requires `x-internal-secret` matching the service's own `NOTIF_INTERNAL_SECRET` (constant-time compared). All best-effort — failures logged, not propagated to the caller.

| Method | Path                           | Caller       | Effect                                   |
| ------ | ------------------------------ | ------------ | ---------------------------------------- |
| `POST` | `/internal/notify`             | Any service  | Insert notification, emit to `user:<id>` |
| `POST` | `/internal/broadcast`          | Any service  | Emit one allowlisted event to `admins`   |
| `POST` | `/internal/disconnect/:userId` | Auth service | Kill all sockets in `user:<userId>`      |

### Allowlisted broadcast events

```js
[
  "university:new",
  "university:reviewed",
  "program:new",
  "program:reviewed",
  "report:new",
  "report:reviewed",
];
```

All emits funnel through `utils/broadcast.js`:

```js
function broadcastToAdmins(event, payload) {
  getIo().to("admins").emit(event, payload);
}
```

In-process callers (report controllers) call it directly. Cross-service callers hit `POST /internal/broadcast`. Same helper, two entry points.

---

# Part IV — Frontend

## 8. Frontend structure

```
providers/SocketProvider.tsx    # one socket per authenticated session
hooks/useNotifications.ts       # notification state + admin counts + socket subscriptions
hooks/useAuthFetch.ts           # fetch wrapper with Bearer + 401 retry
components/NotificationsDropdown.tsx
components/ReportModal.tsx
components/AnnouncementModal.tsx
```

### SocketProvider

```tsx
const s = io(NEXT_PUBLIC_NOTIF_URL, {
  auth: { token: getAccessToken() },
  transports: ["websocket", "polling"],
  reconnection: true,
});
```

Created on `user.id` change, destroyed on logout. On `connect_error: 'unauthorized'`, the client refreshes the token and reconnects once; on refresh failure, `clearAuth()`.

### useNotifications

Mounted once (navbar). Responsibilities:

1. **Fetch on `connect`** — refetch notifications + counts on every connect/reconnect. Sockets are hints; HTTP is truth.
2. **`notification:new`** — prepend to list, increment unread count.
3. **`notification:read` / `notification:all_read`** — update local state.
4. **Six admin work signals** (`*:new`, `*:reviewed`) — call `refreshAdminCounts()`.

`totalBadge = unreadCount + (isAdmin ? adminTotal : 0)`.

### Per-tab subscriptions

Each dashboard tab subscribes to the events that affect its list:

| Component           | Events                                  | Action                     |
| ------------------- | --------------------------------------- | -------------------------- |
| `UniversitiesTab`   | `university:new`, `university:reviewed` | Refetch approved + pending |
| `ProgramsDashboard` | `program:new`, `program:reviewed`       | Refetch approved + pending |
| `ReportsDashboard`  | `report:new`, `report:reviewed`         | Refetch list               |

Duplication with `useNotifications` is intentional — the bell needs updates even when the tab is unmounted; the tab needs to refetch its full list, not just bump a counter.

---

# Part V — Events and integration

## 9. Event catalog

| Event                   | Emitter          | Target                | Payload  | Client reaction            |
| ----------------------- | ---------------- | --------------------- | -------- | -------------------------- |
| `notification:new`      | notif controller | `user:<id>` / `users` | Full row | Prepend, +1 badge          |
| `notification:read`     | notif controller | `user:<id>`           | `{ id }` | Mark read locally          |
| `notification:all_read` | notif controller | `user:<id>`           | —        | Clear badge                |
| `university:new`        | teammate service | `admins`              | `{ id }` | Bell refetch + tab refetch |
| `university:reviewed`   | teammate service | `admins`              | `{ id }` | Same                       |
| `program:new`           | teammate service | `admins`              | `{ id }` | Bell refetch + tab refetch |
| `program:reviewed`      | teammate service | `admins`              | `{ id }` | Same                       |
| `report:new`            | notif controller | `admins`              | `{ id }` | Bell refetch + tab refetch |
| `report:reviewed`       | notif controller | `admins`              | `{ id }` | Same                       |

## 10. Cross-service integration

```
auth service ──── POST /internal/disconnect/:userId ───▶ communication
             ◀─── POST /internal/email/send ─────────────

teammate svc ──── POST /internal/broadcast ────────────▶ communication
```

- **Auth → comms:** on logout, password reset, forced change, suspicious-login revoke, and account delete.
- **Comms → auth:** on report close (`status = 'fixed'`) — `POST /internal/email/send` with `template: 'report_fixed'`. Fire-and-forget, `AbortSignal.timeout(5000)`.
- **Teammate → comms:** on uni/program create (`*:new`) and approve/reject/delete (`*:reviewed`). Fire-and-forget, no `await` in the acting admin's request path.

All cross-service calls use `x-internal-secret` (the target service's inbound secret), never a JWT.

---

# Part VI — Operations

## 11. Token revocation model

| Layer            | Enforcement                                                    |
| ---------------- | -------------------------------------------------------------- |
| HTTP request     | `verifyAccessToken` per request; expired → 401                 |
| Socket handshake | `verifyAccessToken` once at connect; expired → `connect_error` |
| Socket events    | No per-event verification                                      |
| Revocation       | `POST /internal/disconnect/:userId` from auth service          |

**Why not per-event:** verifying on every emit would require a blacklist DB query — thousands per second under load. Verifying only at handshake is O(1) per connection, not per event.

**The gap:** a socket can stay connected after its access token expires. Mitigations:

- The auth service calls `/internal/disconnect` on every revocation event.
- All REST endpoints behind any real action still verify the JWT.
- Worst case: a revoked socket receives read-only events until the next reconnect triggers a fresh handshake.

**Do not** kill sockets on `exp` — a timer firing every 15 min per user × tab causes a reconnect storm.

**Rule:** fast path is check-once; slow path is push-based revocation. Never poll a clock.

## 12. Configuration

| Env var                 | Purpose                                         |
| ----------------------- | ----------------------------------------------- |
| `NOTIF_PORT`            | HTTP + WS port (default 7001)                   |
| `NOTIF_INTERNAL_SECRET` | Inbound secret for `/internal/*`                |
| `AUTH_INTERNAL_SECRET`  | Outbound secret for auth `/internal/email/send` |
| `JWT_SECRET`            | Same value as auth service                      |
| `DATABASE_URL`          | Shared Postgres                                 |
| `FRONTEND_URL`          | CORS origin                                     |
| `AUTH_SERVICE_URL`      | `http://auth-service:5000` (internal network)   |

Frontend: `NEXT_PUBLIC_NOTIF_URL`.

Socket auth via `auth: { token }` in the handshake — no cookies. HTTP calls via `Authorization: Bearer` in `useAuthFetch`.
