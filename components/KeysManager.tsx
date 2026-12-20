'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createKeyAction, revokeKeyAction } from '@/app/dashboard/actions';
import { CopyButton } from './Interactive';

interface Key { id: string; name: string; prefix: string; last_used_at: string | null; revoked_at: string | null; created_at: string }

export function KeysManager({ keys, max }: { keys: Key[]; max: number }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [fresh, setFresh] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const active = keys.filter((k) => !k.revoked_at).length;

  async function create(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr('');
    const r = await createKeyAction(name);
    setBusy(false);
    if (!r.ok) return setErr(r.error);
    setFresh(r.data.key); setName(''); router.refresh();
  }
  return (
    <div className="space-y-6">
      <form onSubmit={create} className="card flex flex-wrap items-end gap-3 p-5">
        <div className="min-w-[220px] flex-1"><label className="label" htmlFor="kname">Key name</label><input id="kname" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} className="input" placeholder="production-backend" /></div>
        <button className="btn btn-dark" disabled={busy || active >= max}>Create key</button>
        <p className="w-full font-mono text-[11px] text-mute">{active} / {max} active keys on your plan</p>
        {err && <p role="alert" className="w-full text-[14px] text-red-600">{err}</p>}
      </form>
      {fresh && (
        <div role="status" className="border border-lav-300 bg-lav-200/40 p-5">
          <p className="text-[15px] font-medium">Copy your key now. You will not be able to see it again.</p>
          <div className="mt-3 flex items-center justify-between gap-3 bg-dark p-3"><code className="min-w-0 break-all font-mono text-[13px] text-white">{fresh}</code><CopyButton text={fresh} /></div>
          <button className="mt-3 text-[13px] underline" onClick={() => setFresh('')}>I have saved it</button>
        </div>
      )}
      <div className="card overflow-x-auto"><table className="w-full min-w-[620px] text-left text-[15px]">
        <thead><tr className="border-b border-line font-mono text-[11px] uppercase text-mute"><th className="px-5 py-3 font-normal">Name</th><th className="px-5 py-3 font-normal">Key</th><th className="px-5 py-3 font-normal">Created</th><th className="px-5 py-3 font-normal">Last used</th><th /></tr></thead>
        <tbody>{keys.map((k) => (
          <tr key={k.id} className="border-b border-line last:border-0">
            <td className="px-5 py-3.5 font-medium">{k.name}</td><td className="px-5 py-3.5 font-mono text-[13px]">{k.prefix}…</td>
            <td className="px-5 py-3.5 text-ink/70">{new Date(k.created_at).toLocaleDateString()}</td><td className="px-5 py-3.5 text-ink/70">{k.last_used_at ? new Date(k.last_used_at).toLocaleDateString() : 'Never'}</td>
            <td className="px-5 py-3.5 text-right">{k.revoked_at ? <span className="font-mono text-[11px] text-mute">REVOKED</span> : <button className="text-[14px] text-coral underline" onClick={async () => { if (confirm(`Revoke "${k.name}"? Services using it will stop working.`)) { await revokeKeyAction(k.id); router.refresh(); } }}>Revoke</button>}</td>
          </tr>))}
          {!keys.length && <tr><td colSpan={5} className="px-5 py-10 text-center text-ink/65">No keys yet.</td></tr>}</tbody>
      </table></div>
    </div>
  );
}
