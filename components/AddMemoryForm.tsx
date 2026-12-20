'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { addMemoryAction } from '@/app/dashboard/actions';

interface AddResult { results: { id: string; content: string; labels: string[]; event: string }[]; engine: string }

export function AddMemoryForm({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [res, setRes] = useState<AddResult | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr(''); setRes(null);
    const f = new FormData(e.currentTarget);
    const r = await addMemoryAction({ text: f.get('text'), user_id: f.get('user_id') || undefined, agent_id: f.get('agent_id') || undefined, app_id: f.get('app_id') || undefined, run_id: f.get('run_id') || undefined, infer: f.get('infer') === 'on' });
    setBusy(false);
    if (!r.ok) return setErr(r.error);
    setRes(r.data as AddResult); router.refresh();
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-5">
      <div><label className="label" htmlFor="text">Text to remember</label><textarea id="text" name="text" required rows={compact ? 3 : 4} className="input h-auto py-3" placeholder="I always want a window seat when I fly, and I hate aisle seats." /></div>
      <div className="grid gap-3 sm:grid-cols-4">
        {(['user_id', 'agent_id', 'app_id', 'run_id'] as const).map((k) => <div key={k}><label className="label" htmlFor={`a-${k}`}>{k}</label><input id={`a-${k}`} name={k} className="input" defaultValue={k === 'user_id' ? 'demo_user' : ''} /></div>)}
      </div>
      <label className="flex items-center gap-2 text-[14px]"><input type="checkbox" name="infer" defaultChecked className="accent-lav-600" /> Extract facts (untick to store the text exactly as written)</label>
      {err && <p role="alert" className="text-[14px] text-red-600">{err}</p>}
      <button className="btn btn-dark" disabled={busy}>{busy ? 'Saving…' : 'Add memory'}</button>
      {res && (
        <div role="status" className="border-t border-line pt-4 text-[14px]">
          <p className="font-mono text-[11px] uppercase text-mute">Extracted with {res.engine}</p>
          {res.results.length ? <ul className="mt-2 space-y-1.5">{res.results.map((r) => <li key={r.id}><span className="mr-2 bg-lav-200 px-1.5 py-0.5 font-mono text-[11px] text-lav-600">{r.event === 'NONE' ? 'DUPLICATE' : r.event}</span>{r.content}</li>)}</ul> : <p className="mt-2">Nothing worth remembering was found in that text (check your include/exclude rules).</p>}
        </div>
      )}
    </form>
  );
}
