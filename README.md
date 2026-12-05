# Christmas Countdown Challenge

A mobile-first daily kindness challenge. Each December day unlocks one small act, friends join a group with a short code, and everyone climbs the same leaderboard.

## What it does

- 25 daily Christmas activities, one unlocked per day through December.
- Groups with a six character join code and a shared leaderboard.
- Hold-to-complete day cards with haptic feedback, confetti, and an optional note.
- A winding 25-day map with locked, open, and completed states.
- Account creation with server-side sessions and a Mongo-backed store.
- Mobile-first UI: safe areas, 48px touch targets, reduced-motion support.

## Stack

- **Client:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide icons.
- **Server:** Node.js, Express, TypeScript, `express-session`, MongoDB.
- **Shared:** one package for activity data, types, points, unlock rules, and join-code generation.
- **Workspaces:** npm workspaces (`shared`, `server`, `client`).

## Project layout

```
.
├── client/                 Vite React app
│   ├── src/components/     Day map, hold button, snow, confetti, toasts
│   ├── src/pages/          Splash, auth, dashboard, group, account
│   ├── src/context/        Auth and toast providers
│   └── src/lib/            API client, haptics, dates, sharing
├── server/                 Express API and Mongo repositories
│   ├── src/repositories/   Repository interfaces, Mongo and memory stores
│   ├── src/services/       Auth, groups, completions
│   ├── src/routes/         API routing
│   └── tests/              Vitest unit and API tests
├── shared/                 Activities, types, rules, constants
└── package.json            Root scripts and workspaces
```

## Quick start

Requirements: Node.js 20 or newer, npm 10 or newer, and a MongoDB database (Atlas is fine).

```bash
npm install
cp .env.example .env
```

Fill in `SESSION_SECRET` and the Mongo values in `.env`. Then:

```bash
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` to the server on port 3001.

If you want to try the app without a database, set `USE_MEMORY_STORE=true`. Data is lost on restart.

To run the production build locally:

```bash
npm run build
npm start
```

Open `http://localhost:3001`. Express serves the built client and the API from one origin.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | No | API port. Default `3001`. |
| `NODE_ENV` | No | Use `production` for secure cookies and proxy trust. |
| `SESSION_SECRET` | Yes in production | Signs the session cookie. The server refuses to start in production without a real value. |
| `MONGODB_URI` | No | Full MongoDB connection string. Takes priority over the split values. |
| `MONGODB_USER` | With `MONGODB_URL` | Mongo username. |
| `MONGODB_PASS` | With `MONGODB_URL` | Mongo password. |
| `MONGODB_URL` | With user/pass | Host and database, for example `cluster.example.mongodb.net/my-db`. |
| `USE_MEMORY_STORE` | No | `true` runs the API without MongoDB. Tests use this path. |
| `DEV_UNLOCK_ALL` | No | `true` unlocks all 25 days for demos and review. Keep `false` in production. |
| `CLIENT_ORIGIN` | No | Set when the client is hosted separately. Enables credentialed CORS for that origin. |

The server builds a `mongodb+srv://` URI when `MONGODB_URI` is empty and the split values are present.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Builds shared, then starts the API and Vite together. |
| `npm run build` | Builds shared, server, and client. |
| `npm start` | Starts the compiled server. Serves `client/dist` when present. |
| `npm test` | Builds shared and runs the server test suite. |
| `npm run typecheck` | Typechecks every workspace. |

## Unlocking and scoring

- In December, day `N` unlocks on December `N` and stays unlocked.
- In January, all 25 days are unlocked so late joiners can finish.
- From February through November, no days are unlocked.
- `DEV_UNLOCK_ALL=true` overrides the calendar for demos.
- Past unlocked days can still be completed; future days cannot.
- A completion is worth 10 points, calculated only on the server.
- A user can complete each day once per group. Completing the same day in another group earns points there too.

Unlock checks use the server clock. The client receives `serverTime`, `unlockedThrough`, and `nextUnlockAt` so it does not rely on the device date.

## API

All request and response bodies are JSON. Authentication uses the `xmas.sid` session cookie.

| Method | Path | Auth | Body | Result |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/signup` | No | `username`, `password`, `confirmPassword` | `201 { user }` and a session cookie |
| `POST` | `/api/auth/login` | No | `username`, `password` | `200 { user }` and a session cookie |
| `POST` | `/api/auth/logout` | Yes | none | `200 { ok: true }` |
| `GET` | `/api/me` | No | none | `200 { user }` or `200 { user: null }` |
| `GET` | `/api/days` | Yes | none | `days`, `unlockedThrough`, `serverTime`, `devUnlockAll` |
| `POST` | `/api/groups` | Yes | `name` | `201 { group }` |
| `POST` | `/api/groups/join` | Yes | `code` | `200 { group }` |
| `GET` | `/api/groups` | Yes | none | `{ groups }` with member and point totals |
| `GET` | `/api/groups/:id` | Yes | none | Group, members, current user completions, unlock metadata |
| `GET` | `/api/groups/:id/leaderboard` | Yes | none | `{ leaderboard }` sorted by points, then days, then name |
| `POST` | `/api/groups/:id/completions` | Yes | `day`, optional `note` | `201 { completion, totalPoints, unlockedThrough }` |

Errors use one shape:

```json
{ "error": { "code": "DAY_LOCKED", "message": "That day is still locked." } }
```

Validation limits: usernames are 3 to 20 letters, numbers, or underscores; passwords are 8 to 72 characters; group names are 2 to 40 characters; notes are up to 280 characters; join codes are six characters.

## Data and storage

MongoDB collections:

- `users`: unique case-sensitive `username`, bcrypt password hash.
- `groups`: unique `joinCode`.
- `memberships`: one document per user and group.
- `completions`: one document per user, group, and day, with a unique index.
- `sessions`: server-side session records with a 30-day expiry.

Repositories are behind interfaces in `server/src/repositories/types.ts`. The Mongo implementation is used by the server; the in-memory implementation is used by tests and by `USE_MEMORY_STORE=true`.

## Testing

```bash
npm test
npm run typecheck
npm run build
```

The suite currently covers 21 tests:

- Unlock rules, points, and join-code generation.
- Signup, login, logout, session persistence, and validation.
- Group creation, joining, authorization, locked days, duplicate completions, and leaderboards.

The UI was also checked end to end in a headless browser at a 390x844 mobile viewport: splash, signup, empty dashboard, group creation, join-code display, day map, hold-to-complete, leaderboard, and account.

## Decisions to review

1. **MongoDB instead of SQLite.** Credentials supplied for the challenge made Atlas the practical choice. The repository boundary keeps the storage swap contained; tests use the memory implementation.
2. **Server-calculated points.** The client never sends points. A successful completion always awards the shared constant, which keeps the leaderboard trustworthy.
3. **Calendar unlock through the server clock.** December unlocks by date, January unlocks everything, and other months stay closed. `DEV_UNLOCK_ALL` exists for review and demos, and is reported back by the API.
4. **Past unlocked days stay open.** Missing December 3 on December 7 still lets the user complete day 3, which avoids punishing late joiners.
5. **One completion per day per group.** The unique index is on user, group, and day. A user can earn points for the same day in two different groups because each group has its own board.
6. **Six character join codes without ambiguous characters.** `0`, `1`, `I`, and `O` are excluded so codes are easier to read aloud. Collisions are retried.
7. **Case-sensitive usernames.** `Santa` and `santa` are different accounts. This is simple and predictable, though it can surprise users.
8. **Session cookies in Mongo.** Sessions survive restarts, which matters on serverless or restart-prone hosts. Cookies are `httpOnly`, `sameSite=lax`, and `secure` in production.
9. **`GET /api/me` returns 200 with a null user.** The client can bootstrap auth without treating a normal logged-out state as an error.
10. **Express serves the built client.** One origin in production avoids CORS and cookie complications. A separately hosted client can set `CLIENT_ORIGIN`.
11. **No comments feature.** Notes are stored with the completion and returned only to their author, and there is no feed. This keeps the app focused and avoids moderation needs.
12. **Password rules are deliberately light.** Eight characters minimum and bcrypt hashing, but no composition rules or reset flow. A production version should add reset and email verification.

## Deployment notes

### Option A: one Node service

Deploy the repository to a Node host that supports long-running Express processes. Set `NODE_ENV=production`, `SESSION_SECRET`, and the Mongo variables. Run `npm run build` and start with `npm start`. The server serves `client/dist` and the API on the same origin.

### Option B: Netlify

The repository includes a Netlify deployment setup:

- `netlify.toml` runs `npm run build`, publishes `client/dist`, and bundles `netlify/functions`.
- `netlify/functions/api.ts` wraps the Express app with `serverless-http` and serves it at `/api/*` through a status 200 redirect to the function.
- `server/src/index.ts` still starts the local HTTP server. The function does not call `listen`, and it reuses the shared Express app factory and Mongo connection setup.

Set these environment variables in Netlify:

- `NODE_ENV=production`
- `SESSION_SECRET`
- `MONGODB_URI`, or `MONGODB_URL` with `MONGODB_USER` and `MONGODB_PASS`

The `/api/*` redirect keeps the API and static site on the same origin, so cookies work without `CLIENT_ORIGIN`. The app sets `trust proxy` in production, so Netlify's forwarded protocol is used for secure cookies.

## Known limitations

- No password reset, email verification, or account deletion.
- No rate limiting on auth or join attempts.
- Group membership cannot be left or removed from the UI.
- The in-memory store is for local development and tests only.
- The 25 activities are fixed in `shared/src/activities.json`; there is no admin editor.
