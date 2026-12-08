# DataDeck

**Your data. Persisted. Accessible. Verified.**

DataDeck is a small full-stack web app that proves one chain end to end: a public GitHub repository, a deployed Next.js application, and a real PostgreSQL database. Visitors can create, list, search, edit and delete records, and the status page runs a real query to show the database is alive. Nothing is mocked: if PostgreSQL is down, the app says so.

![Overview](docs/screenshots/overview-desktop.png)

## Screenshots
| Data Explorer | Record detail | System Status | Mobile |
|---|---|---|---|
| ![](docs/screenshots/explorer-desktop.png) | ![](docs/screenshots/detail-desktop.png) | ![](docs/screenshots/status-desktop.png) | ![](docs/screenshots/overview-mobile.png) |

When the database is unreachable: [overview](docs/screenshots/db-down-overview.png), [explorer](docs/screenshots/db-down-explorer.png).

## Stack
Next.js 16 (App Router, Route Handlers) · React 19 · TypeScript · Tailwind CSS 4 · Lucide icons · Zod · PostgreSQL via `pg` · Drizzle ORM and Drizzle Kit · Clerk (optional sign-in, see [CLERK.md](CLERK.md)) · Vitest.
Tested on a local PostgreSQL 16. It uses a plain connection string, so Neon or a DevHub managed PostgreSQL should work, but neither has been tested yet (see DEVHUB.md). See [DEPLOYMENT.md](DEPLOYMENT.md) and [DEVHUB.md](DEVHUB.md).

## Features
- Optional sign-in with Clerk: reads stay public, writes need an account, and each record can only be changed by its creator. Off until the Clerk keys are set. See [CLERK.md](CLERK.md).
- Overview with live metrics and a data-path figure; the connection state comes from a real query.
- Data Explorer: search by name, filter by category, sort, pagination, loading / empty / error states, refresh.
- Create, view, edit and delete records, with confirmation dialog and toasts. Validation runs in the browser and again on the server.
- System Status: a button that runs a query on the server and shows response time, time checked and server version.
- API: `GET/POST /api/records`, `GET/PATCH/DELETE /api/records/{id}`, `GET /api/health`, `POST /api/status/ping`.
- Safety for a public demo: Zod validation, parameterised queries, 16 KB body cap, 4 KB metadata cap, 500-record cap, write rate limit, no internal errors in responses.

## Local development
```bash
cp .env.example .env.local        # set DATABASE_URL
npm install
npm run db:migrate                # explicit migration step, never run at startup
npm run dev                       # http://localhost:3000
```
Check any database before running the app: `DATABASE_URL=... npm run db:probe` (connect, write, read, delete one row).

## Tests
```bash
DATABASE_URL=postgres://... npm test
```
The 16 Vitest tests call the real route handlers against the PostgreSQL in `DATABASE_URL`: connection, create, list (search, filter, sort, pagination), get, update, delete, invalid input, SQL-looking input, oversize bodies, rate limit, and database unavailable. They remove their own rows.

## Configuration
| Variable | Meaning |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string. Server only; never sent to the browser. |
| `DATABASE_SSL` | `require` for hosted databases that need TLS (Neon). |

## Documents
[ARCHITECTURE.md](ARCHITECTURE.md) · [DATABASE.md](DATABASE.md) · [DEPLOYMENT.md](DEPLOYMENT.md) · [DEVHUB.md](DEVHUB.md) · [SECURITY.md](SECURITY.md) · [DESIGN-LOG.md](DESIGN-LOG.md)

## Public demo policy
The demo database is shared. Anything saved may be seen, edited or deleted by other visitors. Do not enter passwords, personal data or anything confidential.

## License
MIT. See [LICENSE](LICENSE).
