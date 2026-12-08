import { auth } from '@clerk/nextjs/server';
import { HttpError } from './http';

/** Clerk is optional. With no keys set the app runs exactly as before: open demo, no sign-in.
 *  The keys may be named CLERK_SECRET_KEY / CLERK_PUBLISHABLE_KEY (Clerk's names) or the shorter CLERK_SECRET / CLERK_PUBLISH. */
const first = (...names: string[]) => names.map((n) => process.env[n]?.trim()).find(Boolean) || '';
export const clerkKey = () => first('CLERK_PUBLISHABLE_KEY', 'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY', 'CLERK_PUBLISHABLE', 'CLERK_PUBLISH');
export const clerkSecret = () => first('CLERK_SECRET_KEY', 'CLERK_SECRET');
export const authEnabled = () => Boolean(clerkSecret() && clerkKey());

// Clerk's SDK reads its own variable names, so mirror the short ones onto them once at startup.
if (!process.env.CLERK_SECRET_KEY && clerkSecret()) process.env.CLERK_SECRET_KEY = clerkSecret();
if (!process.env.CLERK_PUBLISHABLE_KEY && clerkKey()) process.env.CLERK_PUBLISHABLE_KEY = clerkKey();

/** The signed-in Clerk user id, or null when signed out or when auth is not configured. */
export async function currentUserId(): Promise<string | null> {
  if (!authEnabled()) return null;
  const { userId } = await auth();
  return userId ?? null;
}

/** Writes need a signed-in user when Clerk is configured. Returns the user id, or null when auth is off. */
export async function requireWriter(): Promise<string | null> {
  if (!authEnabled()) return null;
  const id = await currentUserId();
  if (!id) throw new HttpError(401, 'sign_in_required', 'Sign in to change records.');
  return id;
}

/** A record with an owner can only be changed by that owner. Unowned (older) records can be changed by any signed-in user. */
export function canModify(ownerId: string | null, userId: string | null): boolean {
  if (!authEnabled()) return true;
  return ownerId == null ? userId != null : ownerId === userId;
}
export function assertCanModify(ownerId: string | null, userId: string | null) {
  if (!canModify(ownerId, userId)) throw new HttpError(403, 'not_owner', 'This record belongs to another user.');
}
