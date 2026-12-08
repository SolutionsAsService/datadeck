import { notFound } from 'next/navigation';
import { getRecord } from '@/db/queries';
import { canModify, currentUserId } from '@/lib/auth';
import { uuidSchema } from '@/lib/validations';
import { RecordForm } from '@/components/records/record-form';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Edit Record' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();
  const r = await getRecord(id).catch(() => undefined);
  if (!r || !canModify(r.ownerId, await currentUserId())) notFound();
  return (<div className="grid gap-5"><header><p className="kicker">Update in PostgreSQL</p><h1 className="text-3xl font-extrabold">Edit Record</h1></header>
    <RecordForm initial={{ id: r.id, name: r.name, category: r.category, description: r.description, metadata: r.metadata }} /></div>);
}
