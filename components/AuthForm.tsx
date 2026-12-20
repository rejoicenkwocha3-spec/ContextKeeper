'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type Mode = 'login' | 'signup' | 'forgot' | 'reset';
const COPY: Record<Mode, { title: string; sub: string; cta: string }> = {
  login: { title: 'Welcome back', sub: 'Sign in to your ContextKeeper account.', cta: 'Sign in' },
  signup: { title: 'Create your account', sub: 'Free to start. No credit card required.', cta: 'Create account' },
  forgot: { title: 'Reset your password', sub: 'We will email you a link to choose a new one.', cta: 'Send reset link' },
  reset: { title: 'Choose a new password', sub: 'Use at least 8 characters.', cta: 'Update password' },
};

function Inner({ mode }: { mode: Mode }) {
  const router = useRouter();
  const sp = useSearchParams();
  const plan = sp.get('plan');
  const rawNext = sp.get('next');
  const next = rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : plan ? `/dashboard/billing?plan=${plan}` : '/dashboard';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const c = COPY[mode];

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(''); setInfo(''); setBusy(true);
    const f = new FormData(e.currentTarget);
    const email = String(f.get('email') ?? ''), password = String(f.get('password') ?? '');
    const sb = createClient();
    const origin = window.location.origin;
    try {
      if (mode === 'login') {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.replace(next); router.refresh();
      } else if (mode === 'signup') {
        if (password.length < 8) throw new Error('Password must be at least 8 characters.');
        const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: String(f.get('name') ?? '') }, emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` } });
        if (error) throw error;
        if (data.session) { router.replace(next); router.refresh(); }
        else setInfo('Check your email for a confirmation link to finish creating your account.');
      } else if (mode === 'forgot') {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/auth/callback?next=/reset-password` });
        if (error) throw error;
        setInfo('If that email has an account, a reset link is on its way.');
      } else {
        if (password.length < 8) throw new Error('Password must be at least 8 characters.');
        const { error } = await sb.auth.updateUser({ password });
        if (error) throw error;
        router.replace('/dashboard'); router.refresh();
      }
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  return (
    <div className="w-full max-w-[440px]">
      <h1 className="text-[34px] font-medium tracking-[-0.03em]">{c.title}</h1>
      <p className="mt-2 text-[16px] text-ink/65">{c.sub}</p>
      {plan && mode === 'signup' && <p className="mt-4 border border-lav-300 bg-lav-200/50 px-3 py-2 text-[14px]">After signing up you can upgrade to the <b className="capitalize">{plan}</b> plan.</p>}
      {info ? <div role="status" className="mt-8 border border-line bg-white p-5 text-[15px]">{info}</div> : (
        <form onSubmit={submit} className="mt-8 space-y-4">
          {mode === 'signup' && <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" className="input" autoComplete="name" /></div>}
          {mode !== 'reset' && <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input" autoComplete="email" /></div>}
          {mode !== 'forgot' && <div><label className="label" htmlFor="password">{mode === 'reset' ? 'New password' : 'Password'}</label><input id="password" name="password" type="password" required minLength={mode === 'login' ? 1 : 8} className="input" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></div>}
          {error && <p role="alert" className="text-[14px] text-red-600">{error}</p>}
          <button className="btn btn-dark w-full" disabled={busy}>{busy ? 'Please wait…' : c.cta}</button>
          {mode === 'login' && <p className="text-right text-[14px]"><Link href="/forgot-password" className="text-lav-600 underline">Forgot password?</Link></p>}
        </form>
      )}
      <p className="mt-8 text-[15px] text-ink/65">
        {mode === 'login' && <>New here? <Link href="/signup" className="text-lav-600 underline">Create an account</Link></>}
        {mode === 'signup' && <>Already have an account? <Link href="/login" className="text-lav-600 underline">Sign in</Link></>}
        {(mode === 'forgot' || mode === 'reset') && <Link href="/login" className="text-lav-600 underline">Back to sign in</Link>}
      </p>
    </div>
  );
}

export function AuthForm({ mode }: { mode: Mode }) {
  return <Suspense><Inner mode={mode} /></Suspense>;
}
