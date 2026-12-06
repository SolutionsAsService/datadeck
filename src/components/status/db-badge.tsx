'use client';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export type DbState = 'checking' | 'connected' | 'disconnected';
export const STATE_UI: Record<DbState, { label: string; dot: string; text: string }> = {
  checking: { label: 'Checking', dot: 'bg-warn', text: 'text-warn' },
  connected: { label: 'Connected', dot: 'bg-accent', text: 'text-accent' },
  disconnected: { label: 'Disconnected', dot: 'bg-err', text: 'text-err' },
};

/** Asks the server for a real database check. The state shown is the answer, never a default. */
export function useDbHealth() {
  const [state, setState] = useState<DbState>('checking');
  const [ms, setMs] = useState<number | null>(null);
  const [schema, setSchema] = useState<string | null>(null);
  const [at, setAt] = useState<Date | null>(null);
  const check = async () => {
    setState('checking');
    try {
      const r = await fetch('/api/health', { cache: 'no-store' });
      const j = await r.json();
      setState(j.database === 'connected' ? 'connected' : 'disconnected'); setMs(j.responseTimeMs ?? null); setSchema(j.schema ?? null);
    } catch { setState('disconnected'); setMs(null); }
    setAt(new Date());
  };
  useEffect(() => { void check(); }, []);
  return { state, ms, at, check, schema };
}

export function DbBadge({ state, className }: { state: DbState; className?: string }) {
  const u = STATE_UI[state];
  return (
    <span role="status" className={cn('inline-flex items-center gap-2 font-semibold', u.text, className)}>
      <span className={cn('size-2.5 rounded-full', u.dot, state === 'checking' && 'animate-pulse')} aria-hidden /> {u.label}
    </span>
  );
}
