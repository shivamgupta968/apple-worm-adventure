# Apple Worm Adventure — VELoop Full Stack Task

Original grid puzzle game with 50 generated levels, React frontend, Express API, auth, progress, wallet, reward ledger, configurable economy, and mock rewarded-ad flow.

## Stack
- React + Vite (client)
- Node.js + Express (server)
- JWT + bcryptjs authentication
- JSON persistence for easy local setup (server/data/db.json); adapter-ready structure. Set MongoDB URI only if you extend storage to Mongo.
- Rewarded ads are **DEMO MOCKS**; no real ad network SDK/SSV integration is included.

## Local setup
Requirements: Node.js 18+ and npm.

### Terminal 1 — backend
```powershell
cd server
npm install
copy .env.example .env
npm run dev
```
API: http://localhost:5000/api and health: http://localhost:5000/api/health

### Terminal 2 — frontend
```powershell
cd client
npm install
copy .env.example .env
npm run dev
```
Open the Vite URL printed (normally http://localhost:5173).

**Windows quick start:** run `START-WINDOWS.bat` from project root; it installs packages and opens both servers in separate windows.

## Environment
`client/.env`: `VITE_GAME_NAME`, `VITE_API_URL`.
`server/.env`: `GAME_NAME`, `PORT`, `JWT_SECRET`, `CLIENT_ORIGIN`.
Change game name in env, restart/rebuild. UI uses one centralized `GAME_NAME`.

## Implemented features
- Grid puzzle, keyboard arrows/WASD, touch direction pad
- Apple collection and growth; worm body collision; hazards; portal requires objective
- 50 levels with level unlocks, move tracking, score, stars, restart, undo, and BFS pathfinding hints that avoid walls, hazards, and the worm body
- Responsive home/dashboard, level selection, game board, completion/failure overlays
- Demo account registration/login; progress persisted on server
- Wallet balance and ledger; level coins, reward transactions, hint spend
- Reward opportunity flow for REVIVE, DOUBLE_SCORE, DOUBLE_COINS, EXTRA_MOVES, HINT, BOOSTER
- Mock ad session with server-side state, one-time grant, caps/cooldown and idempotency key
- Leaderboard, achievements, admin economy screen (optional local demo admin)
- Sound effects + music toggle (browser-generated sound; no external audio assets)
- README, architecture, env examples, ignore rules

## Recent gameplay and security improvements
- Level generation now avoids duplicate apple placements and occupied hazard, wall, worm-start, and portal cells.
- Added a move budget with a visible remaining-moves counter; the extra-moves reward extends that budget.
- The API validates level completion bounds and calculates stars on the server.
- First-time level completion grants coins only once, preventing repeat-completion coin farming.
- Double-score claims update the completed level's saved score and can only be claimed once per session.
- Reward claim retries return the original success response without granting a second reward; reward ledger and grant status are persisted together.
- Only one unexpired pending reward opportunity is allowed per player, and dashboard bonus-coin rewards do not incorrectly require a game session.
- Level scores are calculated from server-side level/apple rules rather than trusting the submitted client score.
- Reward opportunities are tied to the authenticated player's valid game session and expected session state.
- Logout invalidates previously issued JWTs for that account; registration validates email and requires an 8-character password.
- Production startup now requires an explicit CLIENT_ORIGIN; admin controls are hidden from non-admin players.
- GitHub Actions CI checks backend syntax and tests, deterministic generation and occupied-cell tests, BFS hint routing, and a bounded worm-state solver that verifies a route for each of the 50 generated levels within its move budget; the solver test replays each route against collision, apple, and portal rules. The Vite production build also runs on pushes and pull requests.
- API rate limits are applied to authentication, reward, and game routes. Render proxy trust is configured for one ingress hop so per-client IP throttling uses the forwarded client address rather than the shared proxy address.
- Star Collector derives its unlock condition from saved best-stars progress, repairing legacy accounts with stale `totalStars` values.

## Economy / ad safety
Mock rewarded flow explicitly labels itself simulated. Backend creates opportunity, requires a completed mock-provider step, then grants reward once. Configurable per-day limits, per-session cap, cooldown, and ledger. This is a local demo architecture, **not a real ad verification integration**. Before production, integrate an ad provider with signed server-side callbacks/SSV and add MongoDB or another persistent shared store, Redis-backed distributed rate limiting, secure cookie/token refresh, and deployment monitoring. Admin routes already require an authenticated admin account; configure and audit the production admin account separately.

## API
- `POST /api/auth/register`, `/login`, `/logout`, `GET /auth/me`
- `GET /dashboard`, `GET /levels`, `POST /games/start`, `POST /games/complete`
- `GET /wallet`, `GET /wallet/ledger`, `POST /wallet/spend`
- `POST /rewards/opportunity`, `POST /rewards/mock-complete`, `POST /rewards/claim`
- `GET /leaderboard`, `GET /achievements`
- `GET/PUT /admin/economy` (admin only)

## Local demo admin (optional)
Set `SEED_DEMO_ADMIN=true` and `DEMO_ADMIN_PASSWORD` in `server/.env` to create a local demo admin during non-production runs. Never use demo credentials in production.

## Submission checklist
- [ ] Reference game reviewed and design notes recorded
- [ ] Run locally and test levels 1–5 and later levels
- [ ] Real MongoDB persistence adapter added if required by evaluator
- [ ] Real ad network integration + SSV added (currently mocked)
- [ ] Deploy frontend/backend; set environment variables; verify CORS
- [ ] Record demo showing game, wallet, reward flow, leaderboard, admin
- [ ] Add GitHub repo URL and live URLs to submission

## Limitations
- Generated level layouts are deterministic prototypes; manually playtest/tune all 50.
- Demo ads are mock events, not actual ad impressions.
- JSON store is suitable for local demo only, not production multi-instance use.
