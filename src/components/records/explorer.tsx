'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { AlertTriangle, Eye, Pencil, RefreshCw, Search, Trash2 } from 'lucide-react';
import { CATEGORIES } from '@/lib/constants';
import { fmtDate, shortId } from '@/lib/utils';
import { ConfirmDialog } from '@/components/ui/confirm';

type Row = { id: string; name: string; category: string; description: string | null; createdAt: string; updatedAt: string; mine: boolean; owned: boolean };
type Page = { rows: Row[]; total: number; page: number; pages: number; auth: boolean; signedIn: boolean };

export function Explorer() {
  const [q, setQ] = useState(''); const [category, setCategory] = useState(''); const [sort, setSort] = useState('created_desc'); const [page, setPage] = useState(1); const [mine, setMine] = useState(false);
  const [data, setData] = useState<Page | null>(null); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [del, setDel] = useState<Row | null>(null); const [busy, setBusy] = useState(false);
  const seq = useRef(0);

  const load = useCallback(async () => {
    const my = ++seq.current; setLoading(true); setError('');
    try {
      const sp = new URLSearchParams({ page: String(page), pageSize: '10', sort }); if (q) sp.set('q', q); if (category) sp.set('category', category); if (mine) sp.set('mine', '1');
      const r = await fetch(`/api/records?${sp}`, { cache: 'no-store' });
      const j = await r.json();
      if (my !== seq.current) return;
      if (!r.ok) throw new Error(j.message || 'Could not load records');
      setData(j);
    } catch (e) { if (my === seq.current) setError(e instanceof Error ? e.message : 'Could not load records'); }
    finally { if (my === seq.current) setLoading(false); }
  }, [page, q, category, sort, mine]);

  useEffect(() => { const t = setTimeout(load, q ? 250 : 0); return () => clearTimeout(t); }, [load, q]);

  async function confirmDelete() {
    if (!del) return; setBusy(true);
    try {
      const r = await fetch(`/api/records/${del.id}`, { method: 'DELETE' });
      if (!r.ok) throw new Error((await r.json()).message);
      toast.success(`Deleted “${del.name}”`); setDel(null);
      if (data && data.rows.length === 1 && page > 1) setPage(page - 1); else await load();
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Delete failed'); } finally { setBusy(false); }
  }

  const reset = <T,>(f: (v: T) => void) => (v: T) => { f(v); setPage(1); };

  return (
    <div className="grid gap-4">
      <div className="card p-3 grid gap-3 sm:grid-cols-[1fr_180px_190px_auto_auto]">
        <div className="relative">
          <label htmlFor="q" className="sr-only">Search by name</label>
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
          <input id="q" className="field pl-9" placeholder="Search by name" value={q} onChange={(e) => reset(setQ)(e.target.value)} />
        </div>
        <div><label htmlFor="cat" className="sr-only">Category</label>
          <select id="cat" className="field" value={category} onChange={(e) => reset(setCategory)(e.target.value)}>
            <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select></div>
        <div><label htmlFor="sort" className="sr-only">Sort</label>
          <select id="sort" className="field" value={sort} onChange={(e) => reset(setSort)(e.target.value)}>
            <option value="created_desc">Newest first</option><option value="created_asc">Oldest first</option>
            <option value="name_asc">Name A to Z</option><option value="name_desc">Name Z to A</option>
          </select></div>
        {data?.auth && data.signedIn && <button className="btn" aria-pressed={mine} onClick={() => reset(setMine)(!mine)}>{mine ? 'Showing mine' : 'My records'}</button>}
        <button className="btn" onClick={load} aria-label="Refresh data"><RefreshCw size={16} className={loading ? 'animate-spin' : ''} aria-hidden /> Refresh</button>
      </div>

      {error && (
        <div role="alert" className="card p-5 border-err flex items-start gap-3">
          <AlertTriangle className="text-err shrink-0 mt-0.5" aria-hidden />
          <div><p className="font-semibold text-err">Could not load records</p><p className="text-muted">{error}</p>
            <button className="btn mt-3" onClick={load}>Try again</button></div>
        </div>
      )}

      {!error && (
        <div className="card overflow-hidden" aria-busy={loading}>
          {loading && !data ? (
            <div className="p-4 grid gap-3" aria-label="Loading records">{Array.from({ length: 5 }, (_, i) => <div key={i} className="skeleton h-12" />)}</div>
          ) : data && data.rows.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-semibold">{q || category ? 'No records match.' : 'No records yet.'}</p>
              <p className="text-muted">{q || category ? 'Change the search or filter.' : 'Nothing has been saved to the database.'}</p>
              {!(q || category) && <Link href="/records/new" className="btn btn-primary mt-4">Create a record</Link>}
            </div>
          ) : data && (
            <>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-[14px]">
                  <thead className="bg-bg2 text-muted"><tr>
                    {['ID', 'Name', 'Category', 'Description', 'Created', 'Updated', 'Actions'].map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold kicker">{h}</th>)}
                  </tr></thead>
                  <tbody className={loading ? 'opacity-60' : ''}>
                    {data.rows.map((r) => (
                      <tr key={r.id} className="border-t border-line hover:bg-elev/40 transition-colors">
                        <td className="px-4 py-3 mono text-muted">{shortId(r.id)}</td>
                        <td className="px-4 py-3 font-semibold max-w-[200px] truncate"><Link href={`/records/${r.id}`}>{r.name}</Link>{r.owned && <span className="ml-2 text-[11px] px-1.5 py-0.5 rounded-full border border-accent text-accent">yours</span>}</td>
                        <td className="px-4 py-3"><span className="text-[13px] px-2 py-0.5 rounded-full bg-elev border border-line text-accent2">{r.category}</span></td>
                        <td className="px-4 py-3 text-muted max-w-[220px] truncate">{r.description || '—'}</td>
                        <td className="px-4 py-3 mono text-muted whitespace-nowrap">{fmtDate(r.createdAt)}</td>
                        <td className="px-4 py-3 mono text-muted whitespace-nowrap">{fmtDate(r.updatedAt)}</td>
                        <td className="px-4 py-2"><div className="flex gap-1">
                          <Link className="btn !min-h-11 !px-3" href={`/records/${r.id}`} title="View" aria-label={`View ${r.name}`}><Eye size={16} aria-hidden /><span className="sr-only">View</span></Link>
                          {r.mine && <Link className="btn !min-h-11 !px-3" href={`/records/${r.id}/edit`} title="Edit" aria-label={`Edit ${r.name}`}><Pencil size={16} aria-hidden /></Link>}
                          {r.mine && <button className="btn btn-danger !min-h-11 !px-3" onClick={() => setDel(r)} title="Delete" aria-label={`Delete ${r.name}`}><Trash2 size={16} aria-hidden /></button>}
                        </div></td>
                      </tr>))}
                  </tbody>
                </table>
              </div>
              <ul className={`md:hidden divide-y divide-line ${loading ? 'opacity-60' : ''}`}>
                {data.rows.map((r) => (
                  <li key={r.id} className="p-4 grid gap-2">
                    <div className="flex justify-between gap-2 items-start"><Link href={`/records/${r.id}`} className="font-semibold">{r.name}</Link>
                      <span className="text-[13px] px-2 py-0.5 rounded-full bg-elev border border-line text-accent2 shrink-0">{r.category}</span></div>
                    {r.description && <p className="text-muted line-clamp-2">{r.description}</p>}
                    <p className="mono text-muted">{shortId(r.id)} · {fmtDate(r.createdAt)}</p>
                    <div className="flex gap-2">
                      <Link className="btn flex-1" href={`/records/${r.id}`}><Eye size={16} aria-hidden /> View</Link>
                      {r.mine && <Link className="btn flex-1" href={`/records/${r.id}/edit`}><Pencil size={16} aria-hidden /> Edit</Link>}
                      {r.mine && <button className="btn btn-danger" onClick={() => setDel(r)} aria-label={`Delete ${r.name}`}><Trash2 size={16} aria-hidden /></button>}
                    </div>
                  </li>))}
              </ul>
              <div className="flex items-center justify-between gap-3 p-3 border-t border-line">
                <span className="mono text-muted" role="status">{data.total} record{data.total === 1 ? '' : 's'} · page {data.page} of {data.pages}</span>
                <div className="flex gap-2">
                  <button className="btn" disabled={page <= 1 || loading} onClick={() => setPage(page - 1)}>Previous</button>
                  <button className="btn" disabled={page >= data.pages || loading} onClick={() => setPage(page + 1)}>Next</button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
      <ConfirmDialog open={!!del} title="Delete this record?" body={del ? `“${del.name}” will be permanently removed from the database.` : ''} confirmLabel="Delete record" busy={busy} onConfirm={confirmDelete} onCancel={() => setDel(null)} />
    </div>
  );
}
