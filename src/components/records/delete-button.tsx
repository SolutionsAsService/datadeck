'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/confirm';

export function DeleteButton({ id, name }: { id: string; name: string }) {
  const router = useRouter(); const [open, setOpen] = useState(false); const [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true);
    try {
      const r = await fetch(`/api/records/${id}`, { method: 'DELETE' });
      if (!r.ok) throw new Error((await r.json()).message);
      toast.success(`Deleted “${name}”`); router.push('/records'); router.refresh();
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Delete failed'); setBusy(false); setOpen(false); }
  }
  return (<>
    <button className="btn btn-danger" onClick={() => setOpen(true)}><Trash2 size={16} aria-hidden /> Delete</button>
    <ConfirmDialog open={open} title="Delete this record?" body={`“${name}” will be permanently removed from the database.`} confirmLabel="Delete record" busy={busy} onConfirm={go} onCancel={() => setOpen(false)} />
  </>);
}
