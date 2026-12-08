'use client';
import { Show, SignInButton, UserButton } from '@clerk/nextjs';

/** Only rendered inside ClerkProvider (the layout skips it when Clerk is not configured). */
export function AuthBox() {
  return (
    <div className="flex items-center gap-3 min-h-11">
      <Show when="signed-out"><SignInButton mode="modal"><button className="btn w-full">Sign in</button></SignInButton></Show>
      <Show when="signed-in"><UserButton /><span className="text-[13px] text-muted">Signed in</span></Show>
    </div>
  );
}
