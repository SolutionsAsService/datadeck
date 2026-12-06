import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { Explorer } from '@/components/records/explorer';
export const metadata = { title: 'Data Explorer' };
export default function Page() {
  return (<div className="grid gap-5">
    <header className="flex items-end justify-between gap-3 flex-wrap">
      <div><p className="kicker">PostgreSQL · records</p><h1 className="text-3xl font-extrabold">Data Explorer</h1><p className="text-muted">Every row below is read from the database.</p></div>
      <Link href="/records/new" className="btn btn-primary"><PlusCircle size={16} aria-hidden /> Create record</Link>
    </header>
    <Explorer />
  </div>);
}
