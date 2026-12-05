'use client';
import { useState } from 'react';
import { Zap } from 'lucide-react';
import { DbBadge, type DbState } from './db-badge';

type Result = { state: DbState; ms: number | null; at: Date; version?: string; schema?: string };

export function TestConnection() {
  const [res, setRes] = useState<Result | null>(null); const [busy, setBusy] = useState(false); const [history, setHistory] = useState<Result[]>([]);
  async function test() {
    setBusy(true); const t0 = performance.now();
    let r: Result;
    try {
      const x = await fetch('/api/status/ping', { method: 'POST', cache: 'no-store' }); const j = await x.json();
      r = { state: j.database === 'connected' ? 'connected' : 'disconnected', ms: j.responseTimeMs ?? null, at: new Date(), version: j.version, schema: j.schema };
    } catch { r = { state: 'disconnected', ms: Math.round(performance.now() - t0), at: new Date() }; }
    setRes(r); setHistory((h) => [r, ...h].slice(0, 5)); setBusy(false);
  }
  const state: DbState = busy ? 'checking' : res?.state ?? 'checking';
  return (
    <div className="grid gap-4 max-w-2xl">
      <section className="card p-6 grid gap-4" aria-live="polite">
        <p className="kicker">Database status</p>
        {res || busy ? <p className="text-3xl"><DbBadge state={state} className="!text-3xl" /></p> : <p className="text-muted">Not tested yet. Press the button to run a query against PostgreSQL.</p>}
        {res && !busy && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
            <dt className="text-muted">Response time</dt><dd className="mono">{res.ms !== null ? `${res.ms}ms` : 'n/a'}</dd>
            <dt className="text-muted">Last checked</dt><dd className="mono">{res.at.toLocaleTimeString('en-US')}</dd>
            <dt className="text-muted">Schema</dt><dd className={`mono ${res.schema === 'ready' ? '' : 'text-warn'}`}>{res.schema === 'ready' ? 'records table ready' : res.schema === 'missing' ? 'records table missing: run npm run db:migrate' : 'unknown'}</dd>
            <dt className="text-muted">Connection</dt><dd className="mono">PostgreSQL{res.version ? ` ${res.version.split(' ')[0]}` : ''}</dd>
          </dl>
        )}
        <div><button className="btn btn-primary" onClick={test} disabled={busy}><Zap size={16} aria-hidden /> {busy ? 'Testing…' : 'Test connection'}</button></div>
      </section>
      {history.length > 1 && (
        <section className="card p-5"><h2 className="font-bold mb-2">Recent checks</h2>
          <ul className="grid gap-1">{history.map((h, i) => <li key={i} className="flex gap-4 mono"><span className="text-muted">{h.at.toLocaleTimeString('en-US')}</span><DbBadge state={h.state} className="!text-[13px]" /><span>{h.ms ?? '–'}ms</span></li>)}</ul></section>
      )}
    </div>
  );
}
