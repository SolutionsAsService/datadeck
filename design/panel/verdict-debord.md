# Verdict: Debord (claims check)
Anchor: Society of the Spectacle, thesis 1 and 10: the appearance of verification standing in for the thing verified.

**Grade: C+.** The CRUD is real and 16/16 tests pass on my run. But the signature claim, "Verified", is spectacle in three places.

## Findings
1. **[High] "Connected" does not mean "persists".** `/api/health` and `/api/status/ping` run `select now(), current_setting(...)` (queries.ts `pingDatabase`). They never touch `records`. With an unmigrated database the badge shows green Connected while every list or create returns 503. The status page claims "Nothing here is simulated" and the tagline says "Persisted ... Verified". Fix: the probe should write, read and delete a row in a sentinel table, or at least `select 1 from records limit 1`. Return `schema: ok|missing` separately.
2. **[High] DevHub is claimed, not shown.** README, docs/page.tsx and DEVHUB.md say it "works with ... a DevHub managed PostgreSQL" and "without code changes". DEVHUB.md admits it was never run there, but the in-app docs page (src/app/docs/page.tsx:32) and README do not. Fix: reword to "should work; untested on DevHub", and put the same caveat on the docs page. Keep the claim honest until `db:probe` has run against a DevHub database.
3. **[Med] Rate limit overstated.** `clientKey` trusts the client-supplied `x-forwarded-for`, so one header change defeats it. With no header, every caller shares the key `local`, so one visitor can block all the others. The test hits only PATCH on a nonexistent id from one key. It never tests POST or DELETE, spoofing, or the 500-record cap (409 `demo_full`, untested). Fix: trust the header only behind a known proxy, state that in SECURITY.md, and add tests for POST, DELETE and the cap.
4. **[Med] "No credentials leak" is checked only in the response body.** The test asserts on the response text. It does not check the log: `console.error('request failed', code ?? name)` was run, but the evidence line "no credential in server log" has no test behind it. The claim "no credentials ... in its history" in SECURITY.md is also literally false. The git history contains `postgres://nobody:secret-pass@127.0.0.1:1/none` in tests/api.test.ts. It is a fake, but the sentence should say so. Fix: spy on console.error in the test, and reword the sentence.
5. **[Low] Dead link.** README links DESIGN-LOG.md, which does not exist.
6. **[Low] Weak assertions.** "SQL in name is data" only checks `count > 0`. The "health is ok only because a query succeeded" test has no negative twin next to it; the db-down test does that work later. The mobile and touch-target claims in EVIDENCE.md have no test in the repo.

## What I could not verify
- The Playwright 11-step acceptance run and the screenshots (not re-run).
- Any Vercel, Neon or DevHub deploy (the evidence says none was made).
- The browser bundle for DATABASE_URL (static reading only: nothing in src/components imports `@/db`).
- Accessibility, mobile metrics, behaviour under concurrent load.
