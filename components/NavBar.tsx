'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, X } from 'lucide-react';
import { Logo } from './Logo';
import { NAV } from '@/lib/site';
import { createClient } from '@/lib/supabase/client';

export function NavBar() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [signedIn, setSignedIn] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();

  useEffect(() => { setOpen(false); setMenu(null); }, [path]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return;
    createClient().auth.getUser().then(({ data }) => setSignedIn(Boolean(data.user))).catch(() => {});
  }, [path]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);

  return (
    <header className={`sticky top-0 z-50 border-b bg-white/90 backdrop-blur transition-colors ${scrolled ? 'border-line' : 'border-line'}`}>
      <div className="frame flex h-[72px] items-center justify-between bg-white px-5 sm:h-[84px] sm:px-8">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" onMouseLeave={() => setMenu(null)}>
          {NAV.map((n) => 'href' in n ? (
            <Link key={n.label} href={n.href} className="px-3.5 py-2 font-mono text-[13px] uppercase tracking-[0.03em] text-ink hover:text-lav-600">{n.label}</Link>
          ) : (
            <div key={n.label} className="relative" onMouseEnter={() => setMenu(n.label)}>
              <button className="flex items-center gap-1 px-3.5 py-2 font-mono text-[13px] uppercase tracking-[0.03em] text-ink hover:text-lav-600" aria-expanded={menu === n.label} onClick={() => setMenu(menu === n.label ? null : n.label)}>
                {n.label}<ChevronDown size={13} className={`transition-transform ${menu === n.label ? 'rotate-180' : ''}`} />
              </button>
              {menu === n.label && (
                <div className="absolute left-0 top-full min-w-[280px] border border-line bg-white p-2 shadow-[0_18px_40px_-18px_rgba(48,48,59,.35)]">
                  {n.items.map((i) => (
                    <Link key={i.href} href={i.href} className="block px-3 py-2.5 hover:bg-lav-200/50">
                      <span className="text-[15px] font-medium">{i.label}</span>
                      {i.note && <span className="mt-0.5 block text-[13px] text-mute">{i.note}</span>}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          {signedIn ? <Link href="/dashboard" className="btn btn-dark">Dashboard</Link> : (<>
            <Link href="/login" className="btn btn-light">Sign in</Link>
            <Link href="/signup" className="btn btn-dark">Get started</Link>
          </>)}
        </div>
        <button className="p-2 lg:hidden" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X size={28} /> : <Menu size={28} />}</button>
      </div>
      {open && (
        <div className="fixed inset-x-0 top-[72px] bottom-0 overflow-y-auto bg-white px-5 pb-10 pt-4 sm:top-[84px] sm:px-8 lg:hidden">
          {NAV.map((n) => 'href' in n ? (
            <Link key={n.label} href={n.href} className="block border-b border-line py-4 font-mono text-[14px] uppercase">{n.label}</Link>
          ) : (
            <details key={n.label} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-mono text-[14px] uppercase">{n.label}<ChevronDown size={16} className="transition-transform group-open:rotate-180" /></summary>
              <div className="pb-3">{n.items.map((i) => <Link key={i.href} href={i.href} className="block py-2.5 pl-2 text-[17px]">{i.label}</Link>)}</div>
            </details>
          ))}
          <div className="mt-6 grid gap-3">
            {signedIn ? <Link href="/dashboard" className="btn btn-dark">Dashboard</Link> : (<>
              <Link href="/signup" className="btn btn-dark">Get started</Link>
              <Link href="/login" className="btn btn-light">Sign in</Link>
            </>)}
          </div>
        </div>
      )}
    </header>
  );
}
