import type { Metadata, Viewport } from 'next';
import { Toaster } from 'sonner';
import './globals.css';
import { ClerkProvider } from '@clerk/nextjs';
import { Sidebar, MobileNav } from '@/components/layout/nav';
import { AuthBox } from '@/components/layout/auth-box';
import { authEnabled, clerkKey } from '@/lib/auth';

// Read at request time so the Clerk keys come from the project's environment, not from the build.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { default: 'DataDeck — Your data. Persisted. Accessible. Verified.', template: '%s · DataDeck' },
  description: 'A lightweight full-stack database demonstration: a web app that really reads and writes PostgreSQL.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0B0F14' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const on = authEnabled();
  const shell = (
    <html lang="en">
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-accent focus:text-black focus:px-4 focus:py-3 focus:rounded">Skip to content</a>
        <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] min-h-dvh">
          <Sidebar authOn={on} />
          {on && <div className="lg:hidden flex justify-end px-4 pt-3"><AuthBox /></div>}
          <main id="main" className="px-4 sm:px-8 pt-6 pb-28 lg:pb-12 max-w-[1100px] w-full">{children}</main>
        </div>
        <MobileNav />
        <Toaster theme="dark" position="top-center" toastOptions={{ style: { background: '#1B2632', border: '1px solid #263444', color: '#E6EDF3' } }} />
      </body>
    </html>
  );
  return on ? <ClerkProvider publishableKey={clerkKey()} signInUrl="/sign-in" signUpUrl="/sign-up">{shell}</ClerkProvider> : shell;
}
