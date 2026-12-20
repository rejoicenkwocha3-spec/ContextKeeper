'use client';
import { useState } from 'react';

export function ContactForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [err, setErr] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setState('sending');
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const r = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(f) }).catch(() => null);
    if (r?.ok) setState('done'); else { setErr((await r?.json().catch(() => null))?.error ?? 'Something went wrong. Please try again.'); setState('error'); }
  }
  if (state === 'done') return <div className="border border-line bg-white p-8"><h3 className="h3">Thanks, we have your message.</h3><p className="lead mt-3 !text-[17px]">We will reply by email as soon as we can.</p></div>;
  return (
    <form onSubmit={submit} className="space-y-5 border border-line bg-white p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label className="label" htmlFor="name">Name</label><input id="name" name="name" required maxLength={120} className="input" /></div>
        <div><label className="label" htmlFor="email">Work email</label><input id="email" name="email" type="email" required className="input" /></div>
      </div>
      <div><label className="label" htmlFor="company">Company (optional)</label><input id="company" name="company" maxLength={160} className="input" /></div>
      <div><label className="label" htmlFor="message">What are you building?</label><textarea id="message" name="message" required minLength={5} maxLength={4000} rows={6} className="input h-auto py-3" /></div>
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {state === 'error' && <p role="alert" className="text-[14px] text-red-600">{err}</p>}
      <button className="btn btn-dark" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'}</button>
    </form>
  );
}
