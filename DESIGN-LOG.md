# DESIGN-LOG: DataDeck

Mode **Adaptive** (a public developer tool; MAYA). Run type **Full** (new build from `prompt.mdx`). Cost lean. Multi-page: Overview, Data Explorer, Create Record, Record detail and edit, System Status, Documentation.

## 1. Traversal Plan and Frontier
Seed: infrastructure-dashboard language (the brief's own reference), Muller-Brockmann grid for the table and cards, a dotted counterpoint of one plain-language sentence against the technical figure.
Landing figure: the data path (Browser, Server API, Query layer, PostgreSQL) drawn large with the live database state and record counts inside the last box; each box links to the page that shows it. It summarises the whole site and is complete in the first viewport at 1280x800; at 390x844 it becomes four stacked, linked stages.
Frontier (open): non-JS fallback beyond a notice; link styling on diagram boxes; labelled row actions on desktop; a run against a DevHub managed PostgreSQL; a second panel round; a deployed Vercel/Neon acceptance run.

## 2. Decision Records
- **Palette:** the brief fixes the colours (#0B0F14 background, #36D6A0, #45A7E8, #E9B85C, #E46D76), so the topic-derived-palette rule was not applied. Roles: green = connected and primary action, blue = categories and info, amber = Drizzle stage and warnings, red = errors only. State is always paired with a word, never colour alone.
- **Driver:** `pg` with Drizzle's node-postgres adapter instead of Neon's serverless driver, so the same code runs on Neon, DevHub or a local server.
- **Shadcn:** the shadcn CLI was not used; a small Tailwind 4 component layer in the same style (buttons, cards, native `<dialog>` confirm, sonner toasts). Deviation from the brief.
- **Fonts:** system stack with Inter/Geist first; no font download at build.
- **Static-site rule:** DataDeck needs server routes, so it is not a static Shadw site and carries no `fluid.json`; the brief targets Vercel.
- **Truthful status:** health and status run real queries and also check that the `records` table exists.

## 3. Panel Reports
Seated 2 of the 8 the Adaptive Full minimum suggests: Krug (usability) and Debord (claims), one agent each; evidence in `design/panel/EVIDENCE.md`, verdicts in `design/panel/verdict-*.md`, resolutions in `design/panel/RESOLUTIONS.md`. Not seated: Cairo, Holmes, Mace and others (lean cost).

## 4. Anchor Ledger
Anchors were not rated and `import_log.py` / `rate_seats.py` were not run; this run is not in the DADA ledger.

## 5. Compliance Check
- Verified: 21 Vitest integration tests on real PostgreSQL 16 (one mutation was caught); the prompt's 11-step acceptance test in a browser; database-down states; no credential in server output; mobile probe at 390 (no target under 44px, no text under 12px, inputs 16px, no sideways scroll) on five pages.
- Not verified: any deploy (Vercel, Neon, DevHub); a DevHub database; screen reader; real phone; the Mobile Floor via `check_floor.py` (it reads static files and this is a server app, so my own probe stands in).
- **Stop conditions not met:** one panel round with two seats, open frontier above. The run is incomplete.
