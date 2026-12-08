import { authEnabled } from '@/lib/auth';
import { TestConnection } from '@/components/status/test-connection';
export const metadata = { title: 'System Status' };
export const dynamic = 'force-dynamic';
export default function Page() {
  return (<div className="grid gap-5"><header><p className="kicker">Server-side check</p><h1 className="text-3xl font-extrabold">System Status</h1>
    <p className="text-muted max-w-xl">The button sends a request to the server, which runs a real query on PostgreSQL and times it. Nothing here is simulated.</p></header><TestConnection />
    <p className="text-muted" role="status">Sign-in: <strong className="text-fg">{authEnabled() ? 'Clerk is on. Writes need a signed-in user.' : 'off. Set CLERK_SECRET_KEY and CLERK_PUBLISHABLE_KEY to turn it on.'}</strong></p></div>);
}
