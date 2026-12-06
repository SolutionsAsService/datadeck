'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { CATEGORIES, LIMITS } from '@/lib/constants';
import { parseMetadataText } from '@/lib/validations';

type Initial = { id?: string; name: string; category: string; description: string | null; metadata: Record<string, unknown> | null };

export function RecordForm({ initial }: { initial?: Initial }) {
  const router = useRouter();
  const editing = !!initial?.id;
  const [name, setName] = useState(initial?.name ?? ''); const [category, setCategory] = useState(initial?.category ?? '');
  const [description, setDescription] = useState(initial?.description ?? ''); const [meta, setMeta] = useState(initial?.metadata ? JSON.stringify(initial.metadata, null, 2) : '');
  const [ready, setReady] = useState(false); useEffect(() => setReady(true), []);
  const [errors, setErrors] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Name is required.'; else if (name.length > LIMITS.name) errs.name = `Name must be at most ${LIMITS.name} characters.`;
    if (!category) errs.category = 'Choose a category.';
    const m = parseMetadataText(meta); if (!m.ok) errs.metadata = m.error;
    setErrors(errs); if (Object.keys(errs).length || !m.ok) { document.getElementById(Object.keys(errs)[0])?.focus(); return; }
    setBusy(true);
    try {
      const r = await fetch(editing ? `/api/records/${initial!.id}` : '/api/records', {
        method: editing ? 'PATCH' : 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, category, description: description.trim() || null, metadata: m.value }),
      });
      const j = await r.json();
      if (!r.ok) {
        const server: Record<string, string> = {}; for (const i of j.issues ?? []) server[i.path] = i.message; setErrors(server);
        throw new Error(j.issues?.length ? 'Fix the highlighted fields.' : j.message);
      }
      toast.success(editing ? 'Record updated' : 'Record created');
      router.push(`/records/${j.id}`); router.refresh();
    } catch (err) { toast.error(err instanceof Error ? err.message : 'Something went wrong'); setBusy(false); }
  }

  const err = (k: string) => errors[k] ? <p id={`${k}-err`} className="text-err text-[14px] mt-1" role="alert">{errors[k]}</p> : null;
  const aria = (k: string) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${k}-err` : undefined });
  return (
    <form onSubmit={submit} noValidate className="card p-5 sm:p-6 grid gap-5 max-w-2xl">
      <div><label className="label" htmlFor="name">Name <span className="text-err">*</span></label>
        <input id="name" className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={200} autoComplete="off" {...aria('name')} />{err('name')}</div>
      <div><label className="label" htmlFor="category">Category <span className="text-err">*</span></label>
        <select id="category" className="field" value={category} onChange={(e) => setCategory(e.target.value)} {...aria('category')}>
          <option value="">Choose a category</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>{err('category')}</div>
      <div><label className="label" htmlFor="description">Description <span className="font-normal">(optional)</span></label>
        <textarea id="description" className="field min-h-28" value={description} onChange={(e) => setDescription(e.target.value)} {...aria('description')} />{err('description')}</div>
      <div><label className="label" htmlFor="metadata">Metadata <span className="font-normal">(optional JSON object)</span></label>
        <textarea id="metadata" className="field min-h-28 mono !text-[16px]" spellCheck={false} placeholder='{"owner": "me", "tags": ["a", "b"]}' value={meta} onChange={(e) => setMeta(e.target.value)} {...aria('metadata')} />{err('metadata')}</div>
      <p className="text-muted text-[14px]">This is a shared public demo. Do not enter passwords, personal information or anything confidential.</p>
      <noscript><p className="text-warn">This form needs JavaScript to save records.</p></noscript>
      <div className="flex gap-3 flex-wrap">
        <button className="btn btn-primary" disabled={busy || !ready}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create record'}</button>
        <button type="button" className="btn" onClick={() => router.back()}>Cancel</button>
      </div>
    </form>
  );
}
