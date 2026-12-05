import { RecordForm } from '@/components/records/record-form';
export const metadata = { title: 'Create Record' };
export default function Page() {
  return (<div className="grid gap-5"><header><p className="kicker">Write to PostgreSQL</p><h1 className="text-3xl font-extrabold">Create Record</h1></header><RecordForm /></div>);
}
