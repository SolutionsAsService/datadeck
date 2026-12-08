import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Pencil } from 'lucide-react';
import { getRecord } from '@/db/queries';
import { canModify, currentUserId } from '@/lib/auth';
import { uuidSchema } from '@/lib/validations';
import { fmtDate } from '@/lib/utils';
import { JsonView } from '@/components/records/json-view';
import { DeleteButton } from '@/components/records/delete-button';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Record' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();
  let r; let down = false;
  try { r = await getRecord(id); } catch { down = true; }
  if (down) return (<div role="alert" className="card p-6 border-err"><p className="font-semibold text-err">The database could not be reached.</p><Link href="/records" className="btn mt-4">Back to Data Explorer</Link></div>);
  if (!r) notFound();
  const editable = canModify(r.ownerId, await currentUserId());
  const rows: [string, React.ReactNode][] = [
    ['Record ID', <span key="i" className="mono break-all">{r.id}</span>], ['Name', r.name], ['Category', r.category],
    ['Description', r.description || <span className="text-muted">No description</span>],
    ['Created', <span key="c" className="mono">{fmtDate(r.createdAt)}</span>], ['Updated', <span key="u" className="mono">{fmtDate(r.updatedAt)}</span>],
  ];
  return (
    <div className="grid gap-5 max-w-3xl">
      <Link href="/records" className="inline-flex items-center gap-2 min-h-11 text-muted no-underline hover:text-fg"><ArrowLeft size={16} aria-hidden /> Back to Data Explorer</Link>
      <header className="flex items-start justify-between gap-3 flex-wrap">
        <div><p className="kicker">Record</p><h1 className="text-3xl font-extrabold break-words">{r.name}</h1></div>
        {editable && <div className="flex gap-2"><Link href={`/records/${r.id}/edit`} className="btn"><Pencil size={16} aria-hidden /> Edit</Link><DeleteButton id={r.id} name={r.name} /></div>}
      </header>
      <dl className="card divide-y divide-line">
        {rows.map(([k, v]) => <div key={k} className="grid sm:grid-cols-[160px_1fr] gap-1 sm:gap-4 p-4"><dt className="kicker pt-0.5">{k}</dt><dd className="break-words">{v}</dd></div>)}
      </dl>
      <section><h2 className="text-lg font-bold mb-2">Metadata</h2>
        {r.metadata ? <JsonView value={r.metadata} /> : <p className="text-muted">No metadata.</p>}</section>
    </div>
  );
}
