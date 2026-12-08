'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Database, LayoutDashboard, PlusCircle, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AuthBox } from './auth-box';

const ITEMS = [
  { href: '/', label: 'Overview', short: 'Overview', icon: LayoutDashboard },
  { href: '/records', label: 'Data Explorer', short: 'Explorer', icon: Database },
  { href: '/records/new', label: 'Create Record', short: 'Create', icon: PlusCircle },
  { href: '/status', label: 'System Status', short: 'Status', icon: Activity },
  { href: '/docs', label: 'Documentation', short: 'Docs', icon: BookOpen },
];
const active = (path: string, href: string) => href === '/' ? path === '/' : href === '/records' ? path === '/records' || (path.startsWith('/records/') && path !== '/records/new') : path === href || path.startsWith(href + '/');

export function Sidebar({ authOn = false }: { authOn?: boolean }) {
  const path = usePathname();
  return (
    <aside className="hidden lg:flex flex-col gap-6 sticky top-0 h-dvh bg-bg2 border-r border-line p-5">
      <Link href="/" className="flex items-center gap-3 no-underline">
        <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><rect x="2" y="3" width="24" height="6" rx="2" fill="#36D6A0" /><rect x="2" y="11" width="24" height="6" rx="2" fill="#45A7E8" /><rect x="2" y="19" width="24" height="6" rx="2" fill="#E9B85C" /></svg>
        <span className="font-extrabold tracking-wide text-lg">DATADECK</span>
      </Link>
      <nav aria-label="Primary" className="flex flex-col gap-1">
        {ITEMS.map(({ href, label, icon: I }) => (
          <Link key={href} href={href} aria-current={active(path, href) ? 'page' : undefined}
            className={cn('flex items-center gap-3 min-h-11 px-3 rounded-lg no-underline text-[15px] transition-colors', active(path, href) ? 'bg-elev text-fg border border-line' : 'text-muted hover:text-fg hover:bg-card border border-transparent')}>
            <I size={18} aria-hidden /> {label}
          </Link>
        ))}
      </nav>
      {authOn && <div className="mt-auto"><AuthBox /></div>}
      <p className={authOn ? 'text-[13px] text-muted leading-snug' : 'mt-auto text-[13px] text-muted leading-snug'}>Shared demo database. Do not enter passwords or personal data.</p>
    </aside>
  );
}

export function MobileNav() {
  const path = usePathname();
  return (
    <nav aria-label="Primary" className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-bg2/95 backdrop-blur border-t border-line grid grid-cols-5 pb-[env(safe-area-inset-bottom)]">
      {ITEMS.map(({ href, short, icon: I }) => (
        <Link key={href} href={href} aria-current={active(path, href) ? 'page' : undefined}
          className={cn('flex flex-col items-center justify-center gap-1 min-h-14 text-[12px] no-underline', active(path, href) ? 'text-accent' : 'text-muted')}>
          <I size={20} aria-hidden /> {short}
        </Link>
      ))}
    </nav>
  );
}
