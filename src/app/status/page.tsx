import { TestConnection } from '@/components/status/test-connection';
export const metadata = { title: 'System Status' };
export default function Page() {
  return (<div className="grid gap-5"><header><p className="kicker">Server-side check</p><h1 className="text-3xl font-extrabold">System Status</h1>
    <p className="text-muted max-w-xl">The button sends a request to the server, which runs a real query on PostgreSQL and times it. Nothing here is simulated.</p></header><TestConnection /></div>);
}
