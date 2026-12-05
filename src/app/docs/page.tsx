import Link from 'next/link';
export const metadata = { title: 'Documentation' };

const API = [
  ['GET', '/api/records', 'List records. Query: page, pageSize, q, category, sort.'],
  ['POST', '/api/records', 'Create a record. Body: name, category, description?, metadata?.'],
  ['GET', '/api/records/{id}', 'Read one record.'],
  ['PATCH', '/api/records/{id}', 'Update any of name, category, description, metadata.'],
  ['DELETE', '/api/records/{id}', 'Delete a record.'],
  ['GET', '/api/health', 'Runs a real query. 200 when connected, 503 when not.'],
  ['POST', '/api/status/ping', 'Manual connection test with timing and server version.'],
];

export default function Page() {
  return (
    <div className="grid gap-6 max-w-3xl">
      <header><p className="kicker">Reference</p><h1 className="text-3xl font-extrabold">Documentation</h1>
        <p className="text-muted">DataDeck proves one thing: a deployed app can write to and read from a real PostgreSQL database and keep the data across refreshes.</p></header>
      <section className="card p-5 grid gap-2"><h2 className="text-lg font-bold">Public demo policy</h2>
        <ul className="list-disc pl-5 text-muted grid gap-1">
          <li>The database is <b className="text-fg">shared</b>. Anything you save can be seen, edited or deleted by other visitors.</li>
          <li>Do not enter passwords, personal information or anything confidential.</li>
          <li>Writes are rate limited (20 per minute per address), bodies are capped at 16 KB, metadata at 4 KB, and the table holds at most 500 records.</li>
        </ul></section>
      <section className="card p-5 grid gap-3"><h2 className="text-lg font-bold">API</h2>
        <ul className="grid gap-2">{API.map(([m, p, d]) => <li key={m + p} className="grid sm:grid-cols-[70px_220px_1fr] gap-x-3 gap-y-0.5"><b className={`mono ${m === 'GET' ? 'text-accent2' : m === 'DELETE' ? 'text-err' : 'text-accent'}`}>{m}</b><code className="mono break-all">{p}</code><span className="text-muted">{d}</span></li>)}</ul></section>
      <section className="card p-5 grid gap-2"><h2 className="text-lg font-bold">Run it yourself</h2>
        <pre className="mono bg-bg2 border border-line rounded-lg p-4 overflow-x-auto">{`cp .env.example .env.local   # set DATABASE_URL
npm install
npm run db:migrate           # explicit migration step
npm run dev`}</pre>
        <p className="text-muted">Built for any PostgreSQL 14 or newer (tested on 16); it should work with Neon or a DevHub managed PostgreSQL, but it has not been run on either. See DEPLOYMENT.md, DEVHUB.md, DATABASE.md and SECURITY.md in the repository.</p></section>
      <p><Link href="/status" className="btn btn-primary">Test the database connection</Link></p>
    </div>
  );
}
