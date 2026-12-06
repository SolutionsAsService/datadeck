# Security

## Environment variables
`DATABASE_URL` (and `DATABASE_SSL`) are read from `process.env` on the server. `.env`, `.env.*` and `.env.local` are git-ignored; only `.env.example` with empty placeholders is committed. Nothing in `src/components` imports the database module, so the connection string cannot reach the browser bundle.

## Public repository
No real credentials, tokens or connection strings are in the repository (tests use an obviously fake URL to check that failures leak nothing). Set them in the host's environment settings. If a connection string was ever committed, rotate the database password.

## Database credential handling
Use a role with only the rights the app needs (connect, and select/insert/update/delete on `records`). Use a separate role for migrations if your host allows it.

## Input validation
Zod validates every body and query on the server (unknown fields are rejected). The browser validates first for convenience, never as the only check. Bodies over 16 KB get 413, metadata over 4 KB and names over 150 characters get 400. Metadata must be a JSON object. All SQL goes through parameterised Drizzle queries.

## Errors
Responses contain a short code and a fixed message. Connection strings, driver errors and stack traces are logged only as an error code and are never returned. A test checks that a failed connection leaks no host or password.

## Rate limiting
Writes are limited to 20 per minute per client address, in memory. The address comes from `x-forwarded-for` / `x-real-ip`, which a client can spoof unless your host overwrites them (Vercel does); without them all callers share one bucket. On serverless hosts every instance counts separately, so this only slows a casual flood. For a busy public deployment add an edge limiter. The table is also capped at 500 records.

## Public demo data policy
The database is shared. Do not enter passwords, personal information or confidential data. Anyone can read, edit or delete any record. There is no authentication by design.
