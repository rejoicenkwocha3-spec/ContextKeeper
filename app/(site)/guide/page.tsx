import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { CtaBand, PageHero, Section } from '@/components/ui';
import { GUIDES } from '@/lib/content';

export const metadata: Metadata = { title: 'Guide', description: 'Practical answers on adding persistent memory to AI agents and apps.' };

export default function GuideIndex() {
  return (
    <>
      <PageHero eyebrow="GUIDE" title="AI memory guides" sub="Practical answers on adding persistent memory to AI agents and apps." />
      <Section>
        <div className="grid md:grid-cols-2">
          {GUIDES.map((g, i) => (
            <Link key={g.slug} href={`/guide/${g.slug}`} className="group flex flex-col justify-between border-b border-line bg-white p-8 transition-colors hover:bg-lav-200/40 md:border-r md:even:border-r-0 sm:p-10">
              <div><p className="font-mono text-[12px] text-mute">{String(i + 1).padStart(2, '0')} · {g.minutes} MIN READ</p><h2 className="mt-5 text-[26px] font-medium leading-tight tracking-tight">{g.title}</h2><p className="mt-3 text-[16px] text-ink/65">{g.summary}</p></div>
              <span className="mt-10 inline-flex items-center gap-1.5 font-mono text-[12px] uppercase text-lav-600">Read <ArrowUpRight size={14} /></span>
            </Link>
          ))}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
