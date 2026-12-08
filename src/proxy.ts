import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';
import { authEnabled, clerkKey } from '@/lib/auth';

const clerk = clerkMiddleware({ publishableKey: clerkKey() || undefined });

// Reads are public; writes are checked in the route handlers. The proxy only lets Clerk read the session.
export default function proxy(req: NextRequest, evt: NextFetchEvent) {
  if (!authEnabled()) return NextResponse.next();
  return clerk(req, evt);
}

export const config = { matcher: ['/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)', '/(api|trpc)(.*)'] };
