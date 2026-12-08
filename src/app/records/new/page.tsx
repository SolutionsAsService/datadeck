import Link from 'next/link';
import { RecordForm } from '@/components/records/record-form';
import { authEnabled, currentUserId } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Create Record' };
export default async function Page() {
  const gated = authEnabled() && !(await currentUserId());
  return (<div className="grid gap-5"><header><p className="kicker">Write to PostgreSQL</p><h1 className="text-3xl font-extrabold">Create Record</h1></header>
    {gated ? <div className="card p-6 max-w-xl"><p className="font-semibold">Sign in to create records.</p><p className="text-muted">Reading is open to everyone. Each record you create is saved with your Clerk user id, and only you can edit or delete it.</p><Link href="/sign-in" className="btn btn-primary mt-4">Sign in</Link></div> : <RecordForm />}</div>);
}
