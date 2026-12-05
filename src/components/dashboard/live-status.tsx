'use client';
import { RefreshCw } from 'lucide-react';
import { DbBadge, useDbHealth } from '@/components/status/db-badge';

export function LiveStatus() {
  const { state, ms, check } = useDbHealth();
  return (
    <div className="flex items-center gap-3 flex-wrap">
      <DbBadge state={state} />
      {ms !== null && state === 'connected' && <span className="mono text-muted">{ms} ms</span>}
      <button className="btn" onClick={check} aria-label="Test database connection"><RefreshCw size={16} aria-hidden /> Test database connection</button>
    </div>
  );
}
