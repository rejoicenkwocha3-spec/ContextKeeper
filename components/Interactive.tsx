'use client';
import { useEffect, useState } from 'react';
import { Check, ChevronDown, Copy } from 'lucide-react';

export function CopyButton({ text, className = '' }: { text: string; className?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button aria-label="Copy to clipboard" className={`flex items-center gap-1.5 font-mono text-[11px] uppercase text-white/60 hover:text-white ${className}`}
      onClick={() => { navigator.clipboard?.writeText(text); setOk(true); setTimeout(() => setOk(false), 1600); }}>
      {ok ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
    </button>
  );
}

export function Code({ code, lang }: { code: string; lang?: string }) {
  return (
    <div className="max-w-full overflow-hidden bg-dark text-left">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <span className="font-mono text-[11px] uppercase text-white/50">{lang}</span><CopyButton text={code} />
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-[1.7] text-white/90"><code>{code}</code></pre>
    </div>
  );
}

export function CodeTabs({ tabs }: { tabs: { label: string; code: string }[] }) {
  const [i, setI] = useState(0);
  return (
    <div className="border border-line bg-white">
      <div role="tablist" className="flex border-b border-line">
        {tabs.map((t, n) => (
          <button key={t.label} role="tab" aria-selected={i === n} onClick={() => setI(n)}
            className={`px-4 py-3 font-mono text-[12px] uppercase ${i === n ? 'bg-dark text-white' : 'text-ink hover:bg-lav-200/40'}`}>{t.label}</button>
        ))}
      </div>
      <Code code={tabs[i].code} lang={tabs[i].label} />
    </div>
  );
}

export function BigTabs({ tabs }: { tabs: { label: string; body: React.ReactNode }[] }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div role="tablist" className="border-y border-line">
        {tabs.map((t, n) => (
          <button key={t.label} role="tab" aria-selected={i === n} onClick={() => setI(n)}
            className={`block w-full border-b border-line py-5 text-center font-mono text-[13px] uppercase last:border-b-0 sm:py-6 ${i === n ? 'bg-dark text-white' : 'bg-white hover:bg-lav-200/40'}`}>{t.label}</button>
        ))}
      </div>
      <div key={i} className="rise bg-white">{tabs[i].body}</div>
    </div>
  );
}

/** Accordion with a progress rule that auto-advances (like the reference) until the visitor interacts. */
export function ProgressAccordion({ items }: { items: { label: string; title: string; body: string; detail: React.ReactNode }[] }) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => setI((x) => (x + 1) % items.length), 6000);
    return () => clearTimeout(t);
  }, [i, auto, items.length]);
  return (
    <div className="grid border-y border-line lg:grid-cols-2">
      <div>
        {items.map((it, n) => (
          <div key={it.label} className="relative border-b border-line last:border-b-0">
            <button className="flex w-full items-center justify-between px-5 py-7 text-left sm:px-10" aria-expanded={i === n}
              onClick={() => { setAuto(false); setI(n); }}>
              <span className="eyebrow">[ {it.label} ]</span>
              <ChevronDown size={20} className={`transition-transform ${i === n ? 'rotate-180' : ''}`} />
            </button>
            {i === n && (
              <div className="rise px-5 pb-10 sm:px-10">
                <h3 className="h3 !text-[28px]">{it.title}</h3>
                <p className="lead mt-4 max-w-[520px] !text-[17px]">{it.body}</p>
                <div className="mt-8 lg:hidden">{it.detail}</div>
              </div>
            )}
            {i === n && auto && <span className="absolute bottom-0 left-0 h-px bg-lav-600" style={{ animation: 'bar 6s linear forwards' }} />}
          </div>
        ))}
      </div>
      <div className="dots hidden items-center justify-center border-l border-line bg-paper p-10 lg:flex">
        <div key={i} className="rise w-full max-w-[460px]">{items[i].detail}</div>
      </div>
    </div>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="border-y border-line bg-white">
      {items.map((f, n) => (
        <div key={f.q} className="border-b border-line last:border-b-0">
          <button className="flex w-full items-center justify-between gap-6 px-5 py-6 text-left sm:px-10" aria-expanded={open === n} onClick={() => setOpen(open === n ? null : n)}>
            <span className="text-[18px] font-medium tracking-tight sm:text-[20px]">{f.q}</span>
            <ChevronDown size={20} className={`shrink-0 transition-transform ${open === n ? 'rotate-180' : ''}`} />
          </button>
          {open === n && <p className="rise max-w-[760px] px-5 pb-7 text-[16px] leading-relaxed text-ink/70 sm:px-10">{f.a}</p>}
        </div>
      ))}
    </div>
  );
}
