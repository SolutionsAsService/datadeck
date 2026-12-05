# Deployment

## Vercel + Neon
1. Create a public GitHub repository and push this code. No secrets are needed in it.
2. Create a Neon project and database. Copy the connection string (use the pooled one for the app).
3. Run the migration from your machine, once: `DATABASE_URL='<neon string>' DATABASE_SSL=require npm run db:migrate`.
4. In Vercel choose **Add New → Project** and import the repository (framework: Next.js, no overrides).
5. In **Settings → Environment Variables** add `DATABASE_URL` and `DATABASE_SSL=require` for Production and Preview.
6. Deploy. Later schema changes: run `npm run db:generate`, commit the new SQL, run `npm run db:migrate` against the database, then deploy.

Migrations are an explicit step. They are not run by the build or at startup, so a deploy can never silently change production tables.

## Other hosts
Any host that runs Node 20+ and can set `DATABASE_URL` works (`npm run build`, `npm start`). For DevHub see DEVHUB.md.

## Manual verification checklist
1. Open the deployed site. The Overview shows **Connected**.
2. System Status → Test connection shows a response time.
3. Create a record named `Deployment Test`.
4. It appears in the Data Explorer; open its detail page.
5. Refresh the browser. The record is still there.
6. Edit it; reload; the change persists.
7. Delete it (confirm the dialog). It is gone from the Explorer, and `GET /api/records/{id}` returns 404.
8. Optionally stop or break `DATABASE_URL` on a preview: the Overview says **Disconnected** and `/api/health` returns 503.
