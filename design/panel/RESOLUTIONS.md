# Resolutions (round 1: Krug B-, Debord C+; two seats)

| Finding | Seat | Resolution |
|---|---|---|
| "Connected" did not prove the table exists | Debord 1 | Fixed: health and ping also touch `records`; a missing table is 503 `schema: missing`, shown in the UI. Test added (renames the table, checks 503, restores) |
| "Works on DevHub" claimed, never run | Debord 2 | Fixed: README, Docs page, DEVHUB.md now say untested on DevHub and Neon; only local PostgreSQL 16 was run |
| Rate limit overstated, POST/DELETE/cap untested | Debord 3 | Fixed: tests for POST, DELETE, per-address separation, 409 at 500 records. SECURITY.md says x-forwarded-for can be spoofed unless the host overwrites it |
| Log leak claim untested; fake URL in tests vs "no URLs in history" | Debord 4 | Fixed: console.error spy test; SECURITY.md reworded to say tests use a fake URL |
| README links DESIGN-LOG.md that did not exist | Debord 5 | Fixed: this log exists |
| Weak injection test | Debord 6 | Fixed: asserts the string is stored and found, and the table survives |
| Front page explains plumbing, no call to action | Krug 1, 3 | Fixed: plain sentence and green "Create a record" button under the tagline; plain labels ("Checks your input", "Safe SQL queries"); paths removed |
| Empty overview had no prompt | Krug 4 | Fixed: "Empty: create one above" under the zero count |
| Icon-only row actions | Krug 5 | Partly fixed: titles and screen-reader text added. Still icon-only on desktop; mobile cards show labelled buttons |
| Create form failed silently when JS did not load | Krug 2 | Cause on the panel run was a stale `next start` serving 500 for new chunks after a rebuild, not an app fault (reproduced, then cleared by restarting). Added: button disabled until hydrated plus a `noscript` notice, so an early or no-JS submit can no longer reload the page silently |
| Diagram boxes lack link styling | Krug 6 | Not changed |
