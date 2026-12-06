# Architecture

## Frontend
Next.js App Router. Pages that only display data (`/`, `/records/[id]`, `/records/[id]/edit`) are Server Components that query the database directly through `src/db/queries.ts`. Interactive parts are Client Components: the Data Explorer, the record form, the delete button, the connection tester. Client code talks to the database only through the API routes, and nothing under `src/components` imports `src/db`.

## Backend
Route Handlers in `src/app/api`. Every handler: checks the write rate limit, reads the body with a size cap, validates with Zod, calls one function in `src/db/queries.ts`, and returns JSON through `src/lib/http.ts`, which maps any error to a safe response.

## API routes
| Route | Purpose |
|---|---|
| `GET /api/records` | page, pageSize (max 50), q, category, sort |
| `POST /api/records` | create (201) |
| `GET/PATCH/DELETE /api/records/{id}` | one record; 400 for a bad UUID, 404 when missing |
| `GET /api/health` | 200 when a query succeeded, 503 when not |
| `POST /api/status/ping` | manual test: timing and server version |

## Database connection
`src/db/index.ts` keeps one `pg` Pool per process (max 5, 4 s connect timeout, 8 s statement timeout) and wraps it with Drizzle. `DATABASE_URL` is read from `process.env` on first use.

## Data flow
```mermaid
flowchart LR
  B[Browser<br/>form, explorer] -->|fetch JSON| R[Route Handler<br/>rate limit, size cap, Zod]
  R --> Q[queries.ts<br/>Drizzle, parameterised SQL]
  Q --> P[(PostgreSQL<br/>records)]
  S[Server Components] --> Q
  P --> Q --> R --> B
  M[npm run db:migrate] -.explicit step.-> P
```

## Deployment architecture
GitHub holds the code and no secrets. The host (Vercel, or DevHub) builds the Next.js app and gets `DATABASE_URL` from its own environment settings. The database is a separate PostgreSQL service. Migrations are a separate command run by a person or a CI job. See DEPLOYMENT.md.
