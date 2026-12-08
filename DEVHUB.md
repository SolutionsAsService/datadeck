# Testing databases on DevHub

DataDeck talks to PostgreSQL through the standard `pg` driver and a plain connection string, so it should work against a DevHub managed PostgreSQL without code changes. That is untested.

1. Create a managed PostgreSQL database on DevHub and copy its connection string. Databases there are reached through their own hostname, so use that hostname in the string.
2. Check it before anything else:
   ```bash
   DATABASE_URL='postgres://…' npm run db:probe
   ```
   It reports the server version and round-trip time, then writes, reads and deletes one row. Add `DATABASE_SSL=require` only if the database requires TLS.
3. Apply the schema: `DATABASE_URL='postgres://…' npm run db:migrate`.
4. Run the tests against it: `DATABASE_URL='postgres://…' npm test`. They create and remove their own rows.
5. Deploy the app with `DATABASE_URL` set in the project environment, then follow the checklist in DEPLOYMENT.md.

What is verified in this repository: all of the above on a local PostgreSQL 16 (16 tests, the acceptance run in a browser, and the database-down state). It has **not** been run against a DevHub database from this build environment, because no DevHub database credentials were available. Run steps 2 to 4 against yours to confirm; step 2 alone proves connect, write, read and delete.

## Adding sign-in
Set `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` in the same project environment as `DATABASE_URL`, run `npm run db:migrate` (it adds `records.owner_id`), and redeploy. See CLERK.md for the rules and what has been verified.
