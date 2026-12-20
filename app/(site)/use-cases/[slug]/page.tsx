import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, X } from 'lucide-react';
import { CtaBand, Heading, PageHero, Section } from '@/components/ui';
import { USE_CASE_CONTENT } from '@/lib/content';
import { USE_CASES } from '@/lib/site';

type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => USE_CASES.map((u) => ({ slug: u.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const u = USE_CASE_CONTENT[(await params).slug];
  return u ? { title: `${u.name} memory`, description: u.tagline } : {};
}

export default async function UseCase({ params }: P) {
  const u = USE_CASE_CONTENT[(await params).slug];
  if (!u) notFound();
  return (
    <>
      <PageHero eyebrow={u.name.toUpperCase()} title={u.tagline} sub={u.intro}>
        <Link href="/signup" className="btn btn-dark">Get started</Link><Link href="/login" className="btn btn-light">Sign in</Link>
      </PageHero>
      <Section dark>
        <div className="mx-auto max-w-[880px] px-5 py-20 text-center sm:px-8 sm:py-28"><p className="eyebrow !text-white/60">[ THE CHALLENGE ]</p><p className="mt-6 text-[24px] font-medium leading-[1.3] tracking-[-0.02em] sm:text-[34px]">{u.challenge}</p></div>
      </Section>
      <Section>
        <div className="py-20 sm:py-28"><Heading eyebrow="HOW MEMORY HELPS" title="What changes when your agent remembers" /></div>
        <div className="grid border-t border-line md:grid-cols-3">{u.points.map((p, i) => (
          <div key={p.t} className="border-b border-line bg-white p-8 sm:p-10 md:border-b-0 md:border-r md:last:border-r-0"><span className="font-mono text-[12px] text-mute">0{i + 1}</span><h3 className="mt-14 text-[24px] font-medium tracking-tight">{p.t}</h3><p className="mt-3 text-[17px] leading-relaxed text-ink/65">{p.d}</p></div>))}</div>
      </Section>
      <Section>
        <div className="grid md:grid-cols-2">
          <div className="border-b border-line bg-white p-8 sm:p-10 md:border-b-0 md:border-r"><p className="eyebrow !text-left">[ WORTH REMEMBERING ]</p><ul className="mt-6 space-y-3.5">{u.remembers.map((r) => <li key={r} className="flex gap-3 text-[17px]"><Check size={18} className="mt-1 shrink-0 text-lav-600" />{r}</li>)}</ul></div>
          <div className="bg-white p-8 sm:p-10"><p className="eyebrow !text-left">[ BETTER LEFT OUT ]</p><ul className="mt-6 space-y-3.5">{u.avoids.map((r) => <li key={r} className="flex gap-3 text-[17px]"><X size={18} className="mt-1 shrink-0 text-coral" />{r}</li>)}</ul><p className="mt-8 border-t border-line pt-5 text-[15px] leading-relaxed text-ink/65">{u.scopeNote}</p></div>
        </div>
        <p className="border-t border-line px-5 py-4 text-center font-mono text-[11px] uppercase text-mute">Examples are illustrative.</p>
      </Section>
      <CtaBand />
    </>
  );
}
