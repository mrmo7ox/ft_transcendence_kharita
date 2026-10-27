# Zguellou Auth Backend

Authentication, user profile, and session management service. Built with Node.js, Express, and PostgreSQL. Handles JWT issuance, OAuth (Google), 2FA, device trust, and inter-service communication.

## 1. Tech Stack
- **Runtime:** Node.js (v20)
- **Framework:** Express
- **Database:** PostgreSQL (`pg` pool, raw SQL)
- **Auth:** JWT (Access + Refresh), `bcrypt`, `google-auth-library`
- **Email:** Resend (`resend`)
- **Validation:** `express-validator`
- **Logging:** `winston`, `morgan`
- **Testing:** Jest, Supertest

## 2. Directory Structure
```
backend/
├── index.js                  # App entry point (Express setup, routing, error handling)
├── db/                       # PG pool initialization
├── controllers/              # Business logic (auth, categories, cities, diplomas)
├── models/                   # DB queries (refreshToken, cleanup)
├── middleware/               # Auth, rate limits, validation, internal secret checks
├── routes/                   # Express routers (public and internal)
├── utils/                    # Helpers (email, OTP, geo, locale, logger, notifClient)
├── errors/                   # i18n error messages
└── tests/                    # Jest integration/unit tests
```

## 3. Authentication & Session Flow

### JWT Strategy
- **Access Token:** Short-lived (`JWT_EXPIRES_IN`), sent via `Authorization: Bearer <token>`.
- **Refresh Token:** Long-lived, rotated on every use, stored as a SHA-256 hash in `refresh_tokens`.
- **Cookies:** `refresh_token` (httpOnly, secure, `sameSite=lax`), `device_id` (httpOnly).

### Refresh Token Rotation & Reuse Detection
- On `POST /api/auth/refresh`, the old token is revoked and a new one is issued.
- **Reuse Detection:** If a revoked refresh token is presented outside an 8-second grace window, the system assumes compromise, revokes *all* user tokens, and returns `401`.
- **Device Binding:** Refresh tokens are tied to a `device_id` (fingerprinted via User-Agent + IP, hashed). If the device cookie doesn't match the token's device record, the refresh is rejected.

### 2FA (Two-Factor Authentication)
- **Enforced:** Mandatory for `ADMIN` and `SUPERADMIN` roles.
- **Flow:** Valid credentials return a `pending_token` (JWT signed with `PENDING_2FA_SECRET`). The user submits the OTP via `POST /api/auth/verify-2fa` to receive access/refresh tokens.
- **OTP Storage:** Hashed (SHA-256) in `users.pending_2fa_code`.
- **Device Trust:** After successful 2FA, the device is marked `is_trusted = true` for 30 days.
- **Rate Limits:** Max 3 OTP verification attempts per code, max 5 code requests per hour.

### OAuth (Google)
- **Flow:** `/api/auth/google` redirects to Google. `/api/auth/google/callback` validates the state (CSRF protection), exchanges the code, and verifies the ID token.
- **Linking:** Google accounts are distinct from `LOCAL` accounts. If an email is already registered as `LOCAL`, Google login is blocked.
- **Roles:** Admin accounts cannot use Google Sign-In.
- **Pictures:** Google profile pictures are downloaded and re-uploaded to the internal uploader service.

### Token Revocation & Socket Disconnect
- **Blacklist:** Logged-out or rotated access tokens are pushed to `blacklisted_tokens` (with an `expires_at` matching the token).
- **Auth Middleware:** Checks the `blacklisted_tokens` table on every protected request.
- **Notif Service Hook:** When `revokeAllUserTokens()` is called (logout, password reset, reuse detection), it fires an HTTP POST to the notification service's `/internal/disconnect/:userId` to force-kill active WebSockets.

## 4. API Routes

### Public Auth (`/api/auth`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Creates `LOCAL` user, issues tokens, sets cookies |
| POST | `/login` | Validates credentials, checks 2FA, issues tokens |
| POST | `/refresh` | Rotates refresh token, issues new access token |
| POST | `/logout` | Blacklists access token, revokes refresh token |
| POST | `/forgot-password` | Generates reset token, sends email |
| POST | `/reset-password` | Validates reset token, updates password, revokes all sessions |
| POST | `/verify-2fa` | Validates OTP + pending token, issues real tokens |
| POST | `/resend-2fa` | Issues new OTP (rate-limited) |
| POST | `/2fa/revoke-all` | "This wasn't me" flow: revokes all sessions, forces password change |
| POST | `/change-force-password` | Completes forced password change (after revoke-all) |
| GET | `/google` | Redirects to Google OAuth |
| GET | `/google/callback` | Handles OAuth callback |

### Protected Auth (`/api/auth` + `authenticate` middleware)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/profile` | Returns full user profile (interests, diplomas) |
| PATCH | `/profile` | Updates profile, handles image upload (Multer) |
| POST | `/change-own-password` | Validates current password, updates, revokes other sessions |
| PATCH | `/profile/2fa` | Toggles 2FA (requires password, local accounts only) |
| POST | `/delete-my-account` | Verifies password/email, deletes user, blacklists token |
| GET | `/validate` | Returns `{ valid: true, user: { id, role } }` |

### Public Data
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories` | Returns localized categories |
| GET | `/api/cities` | Returns localized cities grouped by region |
| GET | `/api/diplomas` | Returns localized diplomas |
| GET | `/api/diplomas/:id/fields` | Returns fields for a specific diploma |

## 5. Internal API (`/internal`)
Protected by `requireInternalSecret()` middleware (timing-safe string comparison via `crypto.timingSafeEqual`). Requires `x-internal-secret` header.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/internal/email/send` | Notification service calls this to send emails (e.g., `report_fixed`) |
| POST | `/internal/cleanup/all` | Triggers CRON cleanup (blacklisted tokens, reset tokens, expired notifications) |

## 6. Middleware & Security
- **Validation:** `express-validator` schemas handle input sanitization, type coercion, and regex matching. Errors are mapped to i18n keys.
- **Rate Limiting:** `express-rate-limit` applied per route (login, register, refresh, 2FA, profile updates).
- **Locale:** `getLocale(req)` extracts `en`, `fr`, or `ar` from cookies/query params. All errors and emails are localized.
- **CORS:** Configured for the frontend origin with `credentials: true`.
- **Error Handling:** Centralized error middleware logs stack traces via Winston and returns sanitized 500s.

## 7. Database Notes
- Uses raw SQL via `pg` (no ORM in this service).
- Schema relies on PostgreSQL triggers/cascades (e.g., `user_devices`, `refresh_tokens`, `user_interested_categories` cascade on user delete).
- `runAllCleanup()` handles TTL for `blacklisted_tokens`, `password_reset_tokens`, and `notifications`.
