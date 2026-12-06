# Verdict: Usability (Krug) -- Grade B-

Anchor: Don't Make Me Think, the five-second test: what is this, what do I do next.
Verdict: OBJECT (mildly). Clear, calm, readable. The front door explains plumbing instead of pointing at the door.

Observed: 1280x800 and 390x844 overview, probed live. No text under 12px; top-of-page links 17px tall at desktop (text links, padded row hit areas not measured). Existing screenshots reviewed for explorer, detail, mobile.

1. [High] First screen answers "how does it work", not "what do I do". Five seconds in: DATADECK, tagline, a four-box diagram, zeros. The one verb (Create record) is only a sidebar item, and on mobile the first screen is the diagram stacked 4 tall, stats pushed below the fold. Fix: add one green "Create your first record" button under the tagline and one plain line ("Save a record to PostgreSQL, refresh, see it still there"); shrink the diagram.
2. [High] Create form fails silently without JS. At :3100 the CSS and one JS chunk returned 500 (text/plain); the form rendered unstyled, and "Create record" reloaded to /records/new? with no message and nothing saved. Probably my cause is another seat rebuilding .next under the running server, not an app bug, but it exposes no non-JS fallback. Fix: give the form method="post" to a route that works, or a visible "needs JavaScript" notice.
3. [Medium] Jargon on the front page. "parameterised SQL", "Zod validates", "src/app/api", "Next.js 16 · App Router" ask a first-time visitor to decode. Fix: plain labels ("Checks your input", "Saves it"), file paths only in Docs.
4. [Medium] Empty state is a dead end. "0 records · 0 today" with no prompt; the explorer's empty state does link "Create a record", the overview does not. Fix: mirror it on the overview.
5. [Medium] Icon-only row actions (eye, pencil) in the explorer carry no visible label; I could not confirm the row name is clickable. Fix: make the name the link to detail, add "Edit" text or titles.
6. [Low] Diagram boxes are anchors (249x163) with no link look, and a hidden duplicate list repeats them; clickable-or-not is unclear. Fix: style as links or make them plain.

Good: Delete is red and separated from Edit on the detail page; the demo-data warning sits at the sidebar and form; search is the focused field in the explorer.

What I could not verify:
- Live create, find, edit, delete: the running app was unusable (finding 2), so I judged those flows from screenshots only (explorer, detail) and the evidence file's passing acceptance run. No records were created (the one submit never saved).
- Delete confirmation wording and whether edit/validation errors are inline.
- Real-phone thumb reach; the mobile bottom bar overlapping the last stat card (looked clipped in the screenshot).
- Port 3101 was occupied by another process; I started nothing that remains.
