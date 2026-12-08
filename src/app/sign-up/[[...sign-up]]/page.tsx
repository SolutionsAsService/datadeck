import { SignUp } from '@clerk/nextjs';
import { notFound } from 'next/navigation';
import { authEnabled } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Sign up' };
export default function Page() {
  if (!authEnabled()) notFound();
  return <div className="grid place-items-center py-10"><SignUp /></div>;
}
