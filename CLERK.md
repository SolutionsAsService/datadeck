# Sign-in with Clerk

DataDeck can put [Clerk](https://clerk.com) in front of its writes. It is off until both keys are set, so the open demo keeps working without them.

| | Clerk off (no keys) | Clerk on |
| --- | --- | --- |
| Read records, overview, status | everyone | everyone |
| Create | everyone | signed-in users |
| Edit and delete | everyone | the record's creator; records with no owner (made before sign-in) by any signed-in user |
| `GET /api/records?mine=1` | ignored | the caller's own records (401 when signed out) |
| `/api/health` | `"auth":"off"` | `"auth":"clerk"` |

The creator is stored as `records.owner_id` (the Clerk user id, migration `0001_owner.sql`). The API never returns it: each record carries `mine` (may I change it) and `owned` (did I create it).

## Turn it on
1. In the Clerk dashboard create an application and copy the **publishable key** and **secret key**.
2. In the DevHub project's environment settings set `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` (the shorter `CLERK_PUBLISH` and `CLERK_SECRET` also work) (and `DATABASE_URL`). Keys are read when the server starts, not at build time, so the committed `deploy/` build works with any keys.
3. Run the migration against the database once: `DATABASE_URL=... npm run db:migrate`.
4. In Clerk, add the project's address (`https://<project>.couchflare.app`, or your custom domain) to the application's allowed origins and redirect URLs. Redeploy.
5. Check: `/api/health` says `"auth":"clerk"`; signed out, `POST /api/records` answers 401 `sign_in_required`; sign in, create a record, and it shows a "yours" badge in the Data Explorer. A second account sees it without Edit and Delete, and `PATCH`/`DELETE` answer 403 `not_owner`.

## What is verified here
- `tests/auth.test.ts` (7 tests) runs the real route handlers on a real PostgreSQL with only Clerk's session lookup replaced: signed-out writes are refused, ownership is stored and never leaked, other users get 403, unowned records stay manageable, and with Clerk off the demo is unchanged.
- The production build (`npm run ship`) boots with Clerk keys set: pages render, the sign-in page loads, writes are refused when signed out.
- **Not verified:** a real sign-in against a live Clerk application, and a deployment on DevHub. Both need your Clerk keys and a DevHub project.
