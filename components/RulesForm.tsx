'use client';
import { useState } from 'react';
import { saveRulesAction } from '@/app/dashboard/actions';

export function RulesForm({ include, exclude, labels }: { include: string[]; exclude: string[]; labels: string[] }) {
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true);
    const f = new FormData(e.currentTarget);
    const r = await saveRulesAction({ include: String(f.get('include')), exclude: String(f.get('exclude')), labels: String(f.get('labels')) });
    setBusy(false); setMsg(r.ok ? { ok: true, t: 'Saved. New rules apply to the next add request.' } : { ok: false, t: r.error });
  }
  const box = (name: string, title: string, help: string, v: string[], ph: string) => (
    <div className="card p-5"><label className="label" htmlFor={name}>{title}</label><p className="mb-3 text-[14px] text-ink/65">{help}</p><textarea id={name} name={name} rows={6} defaultValue={v.join('\n')} placeholder={ph} className="input h-auto py-3" /><p className="mt-2 font-mono text-[11px] text-mute">One per line</p></div>
  );
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        {box('include', 'Include', 'Only keep facts about these topics. Leave empty to keep everything that looks durable.', include, 'Dietary requirements\nTravel preferences')}
        {box('exclude', 'Exclude', 'Never keep facts about these topics.', exclude, 'Passport and ID numbers\nPayment details')}
        {box('labels', 'Labels', 'Categories to prefer when tagging memories, so you can filter by them.', labels, 'dietary\nmeals\nseating')}
      </div>
      <p className="text-[14px] text-ink/65">Card numbers, SSN-like patterns, private keys and secret API keys are always excluded.</p>
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`text-[14px] ${msg.ok ? 'text-green-700' : 'text-red-600'}`}>{msg.t}</p>}
      <button className="btn btn-dark" disabled={busy}>{busy ? 'Saving…' : 'Save rules'}</button>
    </form>
  );
}
