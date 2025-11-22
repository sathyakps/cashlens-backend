# CashLens Backend (Node + Express + Google OAuth)

Product-ready skeleton you can extend for Gmail/Sheets sync. Uses Authorization Code flow with refresh tokens stored server-side and a **httpOnly** session cookie for the frontend.

## 1) Quick start

```bash
# 1) Install deps
npm install

# 2) Configure env
cp .env.example .env
# Fill GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_REDIRECT_URI

# 3) Dev
npm run dev

# 4) Build + run (prod-like)
npm run build
npm start
```

API runs at `http://localhost:3000` by default.

## 2) Google Cloud setup (one-time)

- Create OAuth client (Web) and set:
  - Authorized JavaScript origins: `http://localhost:4200`, `http://localhost:3000`
  - Authorized redirect URIs: `http://localhost:3000/auth/google/callback`
- Put Client ID/Secret into `.env`

## 3) Important endpoints

- `GET /auth/google/init` → `{ url }` (redirect user agent to this URL)
- `GET /auth/google/callback` → finishes login, sets httpOnly cookie, redirects back to `CLIENT_URL`
- `GET /auth/me` → returns `{ user }` or 401
- `POST /auth/logout` → clears cookie
- `GET /api/hello` → protected demo

## 4) Project layout

```
src/
  index.ts                 # server bootstrap
  app.ts                   # express app (middleware, routes)
  routes.ts                # module routers
  config/env.ts            # env loader + validation
  common/
    errors.ts              # ApiError + global error handler
    http.ts                # asyncHandler utility
    logger.ts              # tiny logger wrapper
  middlewares/
    authSession.ts         # reads JWT cookie, attaches req.user
  modules/
    auth/
      auth.controller.ts   # route handlers
      auth.routes.ts       # /auth routes
      auth.service.ts      # session creation, logout
    google/
      google.service.ts    # OAuth2 client, build URLs, exchange code
    users/
      user.model.ts        # User types
      user.repo.ts         # in-memory user store (swap with DB later)
```

### Replace in-memory store

Implement `users/user.repo.ts` using your DB (SQLite/Postgres). Encrypt `refresh_token` at rest.

### Production

- Set `COOKIE_SECURE=true` and serve over HTTPS.
- Behind a reverse proxy, set `trust proxy` in `app.ts` if needed.
- Add rate limiting & CSRF if you accept POST forms.
