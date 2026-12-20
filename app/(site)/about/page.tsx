import type { Metadata } from 'next';
import Link from 'next/link';
import { Eye, Rocket, Target, Lock, RefreshCw, Activity } from 'lucide-react';
import { CtaBand, Heading, PageHero, Section } from '@/components/ui';

export const metadata: Metadata = { title: 'About us', description: 'Why we are building the memory layer for AI agents.' };

export default function About() {
  return (
    <>
      <PageHero eyebrow="ABOUT US" title="ContextKeeper: the memory layer for AI agents" sub="So every interaction is personal, context-aware and efficient.">
        <Link href="/signup" className="btn btn-dark">Get started</Link><Link href="/docs" className="btn btn-light">Read the docs</Link>
      </PageHero>
      <Section>
        <div className="py-20 sm:py-28"><Heading eyebrow="WHAT WE BELIEVE" title="Persistent memory infrastructure for AI agents" /></div>
        <div className="grid border-t border-line md:grid-cols-3">
          {[[Eye, 'Vision', 'A world where every AI agent remembers the people it serves, and memory is standard infrastructure rather than a side project.'], [Target, 'Mission', 'Make persistent memory as easy for developers to add as a database: one API, sensible defaults, and nothing to maintain.'], [Rocket, 'Purpose', 'End digital amnesia by giving agents memory that is selective, scoped to the right person and kept current as facts change.']].map(([I, t, d]) => {
            const Icon = I as typeof Eye;
            return <div key={t as string} className="border-b border-line bg-white p-8 sm:p-10 md:border-b-0 md:border-r md:last:border-r-0"><Icon size={28} strokeWidth={1.5} className="text-lav-600" /><h3 className="mt-14 text-[26px] font-medium tracking-tight">{t as string}</h3><p className="mt-3 text-[17px] leading-relaxed text-ink/65">{d as string}</p></div>;
          })}
        </div>
      </Section>
      <Section dark>
        <div className="mx-auto max-w-[900px] px-5 py-24 text-center sm:px-8 sm:py-32">
          <p className="text-[28px] font-medium leading-[1.25] tracking-[-0.03em] sm:text-[40px]">Every agentic application needs memory, just as every application needs a database.</p>
          <p className="mt-8 font-mono text-[13px] uppercase text-white/50">Our founding principle</p>
        </div>
      </Section>
      <Section>
        <div className="py-20 sm:py-28"><Heading eyebrow="HOW WE BUILD" title="Built for teams that need control" sub="Memory at scale is infrastructure. These are the properties we hold ourselves to." /></div>
        <div className="grid border-t border-line md:grid-cols-3">
          {[[Lock, 'Scoped', 'Every memory belongs to a user, agent, app or session. Retrieval cannot cross the boundary.'], [RefreshCw, 'Correctable', 'Facts change. New values replace old ones in retrieval, and the old ones stay in history.'], [Activity, 'Observable', 'Every add, edit and delete is logged, and usage is visible against your plan at all times.']].map(([I, t, d]) => {
            const Icon = I as typeof Lock;
            return <div key={t as string} className="border-b border-line bg-white p-8 sm:p-10 md:border-b-0 md:border-r md:last:border-r-0"><Icon size={28} strokeWidth={1.5} className="text-lav-600" /><h3 className="mt-14 text-[26px] font-medium tracking-tight">{t as string}</h3><p className="mt-3 text-[17px] leading-relaxed text-ink/65">{d as string}</p></div>;
          })}
        </div>
      </Section>
      <Section>
        <div className="grid items-center gap-8 px-5 py-16 sm:px-10 md:grid-cols-[1fr_auto]">
          <div><p className="eyebrow">[ TALK TO US ]</p><h3 className="h3 mt-4">Have a question, a use case or a security review?</h3><p className="lead mt-3 !text-[17px]">Tell us what you are building. We read every message.</p></div>
          <Link href="/contact" className="btn btn-dark">Contact us</Link>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
