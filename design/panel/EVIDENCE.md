# Evidence (DataDeck, Adaptive, Full, lean)
App running at http://localhost:3100 against a real local PostgreSQL 16. Brief: /home/user/datadeck/prompt.mdx. Screenshots: docs/screenshots/*.png (desktop 1280x800, mobile 390x844, database-down states).
Measured: 16 Vitest integration tests pass against real Postgres (one mutation, breaking updated_at, was caught); a Playwright run of the prompt's 11-step deployment acceptance test passes; database-down run shows Disconnected / error states, /api/health 503, no credential in server log;
mobile probe at 390: no touch target under 44px, no text under 12px, inputs 16px, no sideways scroll on /, /records, /records/new, /status, /docs.
Not done: no deploy to Vercel/Neon/DevHub (no credentials here), no screen-reader run, no real phone, the in-memory rate limit is per instance. Palette comes from the brief (given hex values), not derived from the topic.
