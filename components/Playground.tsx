'use client';
import { useState } from 'react';
import { searchAction } from '@/app/dashboard/actions';
import { AddMemoryForm } from './AddMemoryForm';

interface Hit { id: string; content: string; labels: string[]; score: number }

export function Playground() {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [prompt, setPrompt] = useState('');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr('');
    const f = new FormData(e.currentTarget);
    const r = await searchAction({ query: f.get('query'), user_id: f.get('user_id') || undefined, agent_id: f.get('agent_id') || undefined, app_id: f.get('app_id') || undefined, run_id: f.get('run_id') || undefined, limit: Number(f.get('limit')) || 10, threshold: Number(f.get('threshold')) || 0 });
    setBusy(false);
    if (!r.ok) { setErr(r.error); setHits(null); return; }
    const h = r.data as Hit[]; setHits(h);
    setPrompt(h.length ? `Known about the user:\n${h.map((x) => `- ${x.content}`).join('\n')}\n\nUser: ${f.get('query')}` : `User: ${f.get('query')}`);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section><h2 className="mb-3 text-[20px] font-medium tracking-tight">1. Store</h2><AddMemoryForm compact /></section>
      <section>
        <h2 className="mb-3 text-[20px] font-medium tracking-tight">2. Retrieve</h2>
        <form onSubmit={submit} className="card space-y-4 p-5">
          <div><label className="label" htmlFor="query">Query</label><input id="query" name="query" required className="input" placeholder="Book my usual flight for Thursday" /></div>
          <div className="grid gap-3 sm:grid-cols-4">{(['user_id', 'agent_id', 'app_id', 'run_id'] as const).map((k) => <div key={k}><label className="label" htmlFor={`s-${k}`}>{k}</label><input id={`s-${k}`} name={k} className="input" defaultValue={k === 'user_id' ? 'demo_user' : ''} /></div>)}</div>
          <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="limit">limit</label><input id="limit" name="limit" type="number" min={1} max={50} defaultValue={5} className="input" /></div><div><label className="label" htmlFor="threshold">threshold (0–1)</label><input id="threshold" name="threshold" type="number" min={0} max={1} step={0.05} defaultValue={0.1} className="input" /></div></div>
          {err && <p role="alert" className="text-[14px] text-red-600">{err}</p>}
          <button className="btn btn-dark" disabled={busy}>{busy ? 'Searching…' : 'Search memories'}</button>
        </form>
        {hits && (
          <div className="mt-5" role="status">
            {hits.length ? <ul className="card divide-y divide-line">{hits.map((h) => (
              <li key={h.id} className="flex items-center gap-4 px-4 py-3"><div className="min-w-0 flex-1"><p className="text-[15px]">{h.content}</p><p className="mt-1 font-mono text-[11px] text-lav-600">{h.labels.join(' · ')}</p></div>
                <div className="w-20 shrink-0"><div className="h-1.5 bg-line"><div className="h-full bg-lav-600" style={{ width: `${Math.round(h.score * 100)}%` }} /></div><p className="mt-1 text-right font-mono text-[12px]">{h.score.toFixed(2)}</p></div></li>))}</ul>
              : <p className="card px-4 py-6 text-center text-[15px] text-ink/65">No memories matched. Lower the threshold or check the identifiers.</p>}
            <p className="label mt-5">Prompt context you would send to your model</p>
            <pre className="overflow-x-auto bg-dark p-4 font-mono text-[12.5px] leading-relaxed text-white/90 whitespace-pre-wrap">{prompt}</pre>
          </div>
        )}
      </section>
    </div>
  );
}
