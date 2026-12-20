import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { CtaBand, Section } from '@/components/ui';
import { Code } from '@/components/Interactive';
import { GUIDES } from '@/lib/content';

type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => GUIDES.map((g) => ({ slug: g.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const slug = (await params).slug;
  const g = GUIDES.find((x) => x.slug === slug);
  return g ? { title: g.title, description: g.summary } : {};
}

export default async function GuidePage({ params }: P) {
  const slug = (await params).slug;
  const g = GUIDES.find((x) => x.slug === slug);
  if (!g) notFound();
  return (
    <>
      <Section className="bg-white">
        <article className="mx-auto max-w-[760px] px-5 py-16 sm:px-8 sm:py-24">
          <Link href="/guide" className="inline-flex items-center gap-2 font-mono text-[12px] uppercase text-mute hover:text-lav-600"><ArrowLeft size={14} /> All guides</Link>
          <p className="eyebrow mt-10 !text-left text-mute">{g.minutes} MIN READ</p>
          <h1 className="mt-4 text-[36px] font-medium leading-[1.1] tracking-[-0.03em] sm:text-[52px]">{g.title}</h1>
          <p className="lead mt-5">{g.summary}</p>
          <div className="mt-12 space-y-5 text-[18px] leading-[1.75] text-ink/80">
            {g.body.map((b, i) => (
              <div key={i}>
                {b.h && <h2 className="mt-10 text-[26px] font-medium tracking-tight text-ink">{b.h}</h2>}
                {b.p && <p className="mt-3">{b.p}</p>}
                {b.list && <ul className="mt-3 list-disc space-y-2 pl-6">{b.list.map((l) => <li key={l}>{l}</li>)}</ul>}
                {b.code && <div className="mt-3"><Code code={b.code} lang="code" /></div>}
              </div>
            ))}
          </div>
        </article>
      </Section>
      <CtaBand />
    </>
  );
}
