'use client';
import { useEffect, useRef } from 'react';

/** Accessible confirmation using the native <dialog>: focus is trapped, Escape closes, the page behind is inert. */
export function ConfirmDialog({ open, title, body, confirmLabel, busy, onConfirm, onCancel }: {
  open: boolean; title: string; body: string; confirmLabel: string; busy?: boolean; onConfirm: () => void; onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); onCancel(); }} aria-labelledby="cd-t"
      className="m-auto w-[min(92vw,420px)] rounded-xl border border-line bg-card text-fg p-0 backdrop:bg-black/60">
      <div className="p-6">
        <h2 id="cd-t" className="text-lg font-bold">{title}</h2>
        <p className="text-muted mt-2">{body}</p>
        <div className="mt-6 flex gap-3 justify-end">
          <button className="btn" onClick={onCancel} autoFocus>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>{busy ? 'Deleting…' : confirmLabel}</button>
        </div>
      </div>
    </dialog>
  );
}
