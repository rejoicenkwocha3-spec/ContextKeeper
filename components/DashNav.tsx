'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, Brain, CreditCard, FlaskConical, Home, KeyRound, LogOut, Settings, SlidersHorizontal, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Logo } from './Logo';

const LINKS = [
  { href: '/dashboard', label: 'Overview', icon: Home },
  { href: '/dashboard/memories', label: 'Memories', icon: Brain },
  { href: '/dashboard/playground', label: 'Playground', icon: FlaskConical },
  { href: '/dashboard/rules', label: 'Memory rules', icon: SlidersHorizontal },
  { href: '/dashboard/keys', label: 'API keys', icon: KeyRound },
  { href: '/dashboard/usage', label: 'Usage', icon: BarChart3 },
  { href: '/dashboard/billing', label: 'Billing', icon: CreditCard },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export function DashNav({ email, plan }: { email: string; plan: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const nav = (
    <nav className="flex-1 space-y-0.5 px-3 py-4">
      {LINKS.map((l) => {
        const on = l.href === '/dashboard' ? path === l.href : path.startsWith(l.href);
        return <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 text-[15px] transition-colors ${on ? 'bg-lav-200/70 font-medium text-dark' : 'text-ink/70 hover:bg-lav-200/40'}`}><l.icon size={18} strokeWidth={1.7} />{l.label}</Link>;
      })}
    </nav>
  );
  const foot = (
    <div className="border-t border-line p-4">
      <p className="truncate text-[13px] text-ink/70" title={email}>{email}</p>
      <p className="mt-0.5 font-mono text-[11px] uppercase text-lav-600">{plan} plan</p>
      <form action="/auth/signout" method="post"><button className="mt-3 flex items-center gap-2 text-[14px] text-ink/70 hover:text-ink"><LogOut size={15} /> Sign out</button></form>
    </div>
  );
  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-[250px] shrink-0 flex-col border-r border-line bg-white lg:flex">
        <div className="border-b border-line px-5 py-5"><Logo href="/dashboard" /></div>{nav}{foot}
      </aside>
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:hidden">
        <Logo href="/dashboard" /><button aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && <div className="fixed inset-x-0 bottom-0 top-[61px] z-30 flex flex-col overflow-y-auto bg-white lg:hidden">{nav}{foot}</div>}
    </>
  );
}
