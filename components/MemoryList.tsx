'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Check, History, Pencil, Trash2, X } from 'lucide-react';
import { deleteMemoryAction, updateMemoryAction } from '@/app/dashboard/actions';

export interface Mem { id: string; content: string; labels: string[]; user_id: string | null; agent_id: string | null; app_id: string | null; run_id: string | null; status: string; created_at: string }
export interface Hist { memory_id: string; event: string; old_content: string | null; new_content: string | null; created_at: string }

export function MemoryList({ items, history }: { items: Mem[]; history: Hist[] }) {
  const router = useRouter();
  const [edit, setEdit] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [showHist, setShowHist] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const [pending, start] = useTransition();

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) => start(async () => { const r = await fn(); if (!r.ok) setErr(r.error ?? 'Failed'); else { setErr(''); setEdit(null); router.refresh(); } });

  return (
    <div>
      {err && <p role="alert" className="mb-3 text-[14px] text-red-600">{err}</p>}
      <div className="card divide-y divide-line">
        {items.map((m) => (
          <div key={m.id} className={`px-5 py-4 ${m.status === 'superseded' ? 'bg-paper' : ''}`}>
            {edit === m.id ? (
              <div className="flex gap-2"><input value={text} onChange={(e) => setText(e.target.value)} className="input" aria-label="Memory text" autoFocus />
                <button className="btn btn-dark !px-3" disabled={pending} onClick={() => run(() => updateMemoryAction(m.id, text) as never)} aria-label="Save"><Check size={16} /></button>
                <button className="btn btn-light !px-3" onClick={() => setEdit(null)} aria-label="Cancel"><X size={16} /></button></div>
            ) : (
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <p className={`break-words text-[16px] ${m.status === 'superseded' ? 'text-mute line-through' : ''}`}>{m.content}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                    {m.status === 'superseded' && <span className="bg-coral/15 px-1.5 py-0.5 text-coral">SUPERSEDED</span>}
                    {([['user', m.user_id], ['agent', m.agent_id], ['app', m.app_id], ['run', m.run_id]] as const).filter(([, v]) => v).map(([k, v]) => <span key={k} className="bg-line px-1.5 py-0.5">{k}: {v}</span>)}
                    {m.labels.map((l) => <span key={l} className="bg-lav-200 px-1.5 py-0.5 text-lav-600">{l}</span>)}
                    <time className="text-mute">{new Date(m.created_at).toLocaleDateString()}</time>
                  </div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button className="p-2 text-ink/60 hover:text-ink" aria-label="History" onClick={() => setShowHist(showHist === m.id ? null : m.id)}><History size={16} /></button>
                  {m.status === 'active' && <button className="p-2 text-ink/60 hover:text-ink" aria-label="Edit" onClick={() => { setEdit(m.id); setText(m.content); }}><Pencil size={16} /></button>}
                  <button className="p-2 text-ink/60 hover:text-coral" aria-label="Delete" disabled={pending} onClick={() => confirm('Delete this memory permanently?') && run(() => deleteMemoryAction(m.id) as never)}><Trash2 size={16} /></button>
                </div>
              </div>
            )}
            {showHist === m.id && (
              <ul className="mt-3 space-y-1.5 border-l-2 border-lav-300 pl-4 text-[14px]">
                {history.filter((h) => h.memory_id === m.id).map((h, i) => <li key={i}><span className="font-mono text-[11px] text-lav-600">{h.event}</span> {h.old_content && <span className="text-mute line-through">{h.old_content}</span>} {h.new_content && <span>{h.new_content}</span>} <time className="font-mono text-[11px] text-mute">{new Date(h.created_at).toLocaleString()}</time></li>)}
                {!history.some((h) => h.memory_id === m.id) && <li className="text-mute">No history recorded.</li>}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
