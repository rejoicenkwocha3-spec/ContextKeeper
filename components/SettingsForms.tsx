'use client';
import { useState } from 'react';
import { changePasswordAction, deleteAccountAction, saveProfileAction } from '@/app/dashboard/actions';

const Msg = ({ m }: { m: { ok: boolean; t: string } | null }) => m && <p role={m.ok ? 'status' : 'alert'} className={`text-[14px] ${m.ok ? 'text-green-700' : 'text-red-600'}`}>{m.t}</p>;

export function SettingsForms({ email, name, company }: { email: string; name: string; company: string }) {
  const [p, setP] = useState<{ ok: boolean; t: string } | null>(null);
  const [pw, setPw] = useState<{ ok: boolean; t: string } | null>(null);
  const [del, setDel] = useState<{ ok: boolean; t: string } | null>(null);
  return (
    <div className="max-w-[640px] space-y-6">
      <form className="card space-y-4 p-5" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const r = await saveProfileAction({ full_name: String(f.get('full_name')), company: String(f.get('company')) }); setP(r.ok ? { ok: true, t: 'Profile saved.' } : { ok: false, t: r.error }); }}>
        <h2 className="text-[20px] font-medium tracking-tight">Profile</h2>
        <div><label className="label">Email</label><input value={email} disabled className="input bg-paper" /></div>
        <div className="grid gap-4 sm:grid-cols-2"><div><label className="label" htmlFor="full_name">Full name</label><input id="full_name" name="full_name" defaultValue={name} className="input" /></div><div><label className="label" htmlFor="company">Company</label><input id="company" name="company" defaultValue={company} className="input" /></div></div>
        <Msg m={p} /><button className="btn btn-dark">Save profile</button>
      </form>
      <form className="card space-y-4 p-5" onSubmit={async (e) => { e.preventDefault(); const form = e.currentTarget; const r = await changePasswordAction(String(new FormData(form).get('password'))); setPw(r.ok ? { ok: true, t: 'Password updated.' } : { ok: false, t: r.error }); if (r.ok) form.reset(); }}>
        <h2 className="text-[20px] font-medium tracking-tight">Password</h2>
        <div><label className="label" htmlFor="password">New password</label><input id="password" name="password" type="password" minLength={8} required autoComplete="new-password" className="input" /></div>
        <Msg m={pw} /><button className="btn btn-dark">Update password</button>
      </form>
      <form className="space-y-4 border border-coral/40 bg-white p-5" onSubmit={async (e) => { e.preventDefault(); const r = await deleteAccountAction(String(new FormData(e.currentTarget).get('confirm'))); if (r && !r.ok) setDel({ ok: false, t: r.error }); }}>
        <h2 className="text-[20px] font-medium tracking-tight text-coral">Delete account</h2>
        <p className="text-[14px] text-ink/70">This permanently deletes your account, all memories, history, API keys and usage records. It cannot be undone. Cancel any paid subscription first.</p>
        <div><label className="label" htmlFor="confirm">Type your email to confirm</label><input id="confirm" name="confirm" required className="input" /></div>
        <Msg m={del} /><button className="btn bg-coral text-white hover:bg-red-600">Delete my account</button>
      </form>
    </div>
  );
}
