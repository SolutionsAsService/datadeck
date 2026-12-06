import Link from 'next/link';
import { ArrowRight, Database, PlusCircle } from 'lucide-react';
import { overview } from '@/db/queries';
import { Pipeline } from '@/components/dashboard/pipeline';
import { LiveStatus } from '@/components/dashboard/live-status';
import { fmtDate, shortId } from '@/lib/utils';
import { APP } from '@/lib/constants';

export const dynamic = 'force-dynamic';

async function load() {
  try { return { ok: true as const, ...(await overview()) }; } catch { return { ok: false as const }; }
}

export default async function Overview() {
  const d = await load();
  return (
    <div className="grid gap-6">
      <header>
        <p className="kicker">Full-stack PostgreSQL demonstration</p>
        <h1 className="text-[clamp(32px,6vw,56px)] leading-[1.02] font-extrabold tracking-tight mt-2">DATADECK</h1>
        <p className="text-[clamp(18px,2.4vw,22px)] text-muted mt-2">{APP.tagline}</p>
        <p className="mt-3 max-w-xl">Save a note, refresh the page, and it is still there: this app stores everything in a real PostgreSQL database.</p>
        <div className="mt-4 flex gap-3 flex-wrap"><Link href="/records/new" className="btn btn-primary"><PlusCircle size={16} aria-hidden /> Create a record</Link><Link href="/status" className="btn">Test the database</Link></div>
      </header>

      <Pipeline state={d.ok ? 'connected' : 'disconnected'} total={d.ok ? d.total : null} today={d.ok ? d.today : null} />

      <section aria-label="Metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Metric k="Total records" v={d.ok ? String(d.total) : '—'} sub={d.ok && d.total === 0 ? 'Empty: create one above' : undefined} />
        <Metric k="Created today (UTC)" v={d.ok ? String(d.today) : '—'} />
        <Metric k="Last database check" v={d.ok ? 'just now' : 'failed'} sub={d.ok ? 'on this page load' : 'database unreachable'} tone={d.ok ? 'ok' : 'err'} />
        <Metric k="Application" v="Running" sub="Web app is up" tone="ok" />
      </section>

      <section className="card p-5 grid gap-4" aria-label="Database connection">
        <h2 className="text-lg font-bold">Database connection</h2>
        <LiveStatus />
      </section>

      <section className="card p-5" aria-label="Recent records">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="text-lg font-bold">Recent records</h2>
          <Link href="/records" className="btn"><Database size={16} aria-hidden /> Browse records</Link>
        </div>
        {!d.ok && <p className="text-err mt-4" role="alert">The database could not be reached, so recent records are unavailable.</p>}
        {d.ok && d.recent.length === 0 && (
          <div className="mt-4 border border-dashed border-line rounded-lg p-8 text-center">
            <p className="text-muted">No records yet. The table is empty because nothing has been saved.</p>
            <Link href="/records/new" className="btn btn-primary mt-4"><PlusCircle size={16} aria-hidden /> Create the first record</Link>
          </div>
        )}
        {d.ok && d.recent.length > 0 && (
          <ul className="mt-3 divide-y divide-line">
            {d.recent.map((r) => (
              <li key={r.id}>
                <Link href={`/records/${r.id}`} className="grid gap-1 sm:grid-cols-[1fr_auto] items-center py-3 min-h-14 no-underline hover:bg-elev/50 -mx-2 px-2 rounded">
                  <span><b className="text-fg">{r.name}</b> <span className="ml-2 text-[13px] px-2 py-0.5 rounded-full bg-elev border border-line text-accent2">{r.category}</span></span>
                  <span className="mono text-muted">{fmtDate(r.createdAt)} · {shortId(r.id)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Quick actions" className="flex gap-3 flex-wrap">
        <Link href="/records/new" className="btn btn-primary"><PlusCircle size={16} aria-hidden /> Create new record</Link>
        <Link href="/records" className="btn">Browse records <ArrowRight size={16} aria-hidden /></Link>
        <Link href="/status" className="btn">Test database connection</Link>
      </section>
    </div>
  );
}

function Metric({ k, v, sub, tone }: { k: string; v: string; sub?: string; tone?: 'ok' | 'err' }) {
  return (
    <div className="card p-4">
      <p className="kicker">{k}</p>
      <p className={`text-3xl font-extrabold mt-1 ${tone === 'err' ? 'text-err' : tone === 'ok' ? 'text-accent' : ''}`}>{v}</p>
      {sub && <p className="text-muted text-[13px]">{sub}</p>}
    </div>
  );
}
