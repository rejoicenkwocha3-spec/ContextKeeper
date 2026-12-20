import type { Metadata } from 'next';
import { Check } from 'lucide-react';
import { CtaBand, Heading, PageHero, Section } from '@/components/ui';
import { Code } from '@/components/Interactive';

export const metadata: Metadata = { title: 'How it works', description: 'The ContextKeeper memory pipeline: extraction, scoping, truth maintenance and retrieval.' };

const stages = [
  { k: '01 EXTRACT', t: 'Extraction', d: 'Text or chat messages go in; short, third-person facts come out. With a Gemini key configured on the server, extraction uses structured JSON output that is validated before anything is stored. Without one, a deterministic rule-based extractor is used. Your include and exclude rules apply either way.', pts: ['Include rules narrow what is kept', 'Exclude rules drop whole categories', 'Card numbers, SSN-like patterns and secret keys are never stored'] },
  { k: '02 SCOPE', t: 'Scoping', d: 'A memory is written with the identifiers you send (user, agent, app, session) and read back only inside the same boundary. A call with no identifier is rejected.', pts: ['Exact match on every identifier supplied', 'Row Level Security on every table', 'Per-account isolation at the database'] },
  { k: '03 MAINTAIN', t: 'Truth maintenance', d: 'Before a new fact is saved it is compared with what is already stored in the same scope. A close match replaces the old fact in retrieval; the old version is kept in history.', pts: ['Exact duplicates are skipped', 'Changed facts supersede the previous value', 'Every change is written to an audit log'] },
  { k: '04 RETRIEVE', t: 'Retrieval', d: 'Three signals are scored in parallel and fused into a single relevance score between 0 and 1. Only the top results are returned.', pts: ['Full-text ranking (50%)', 'Fuzzy text similarity (30%)', 'Label and entity match (20%)'] },
];

export default function HowItWorks() {
  return (
    <>
      <PageHero eyebrow="HOW IT WORKS" title="The memory pipeline, step by step" sub="What happens between your agent sending a message and your prompt receiving context." />
      {stages.map((s) => (
        <Section key={s.k}>
          <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-2 [&>*]:min-w-0">
            <div className="px-5 py-14 sm:px-10 sm:py-20"><p className="eyebrow">[ {s.k} ]</p><h2 className="h3 mt-6 !text-[34px]">{s.t}</h2><p className="lead mt-4 !text-[17px]">{s.d}</p></div>
            <div className="dots flex items-center border-t border-line bg-paper px-5 py-12 sm:px-10 lg:border-l lg:border-t-0"><ul className="w-full max-w-[480px] space-y-3 border border-line bg-white p-7">{s.pts.map((p) => <li key={p} className="flex gap-3 text-[16px]"><Check size={18} className="mt-0.5 shrink-0 text-lav-600" />{p}</li>)}</ul></div>
          </div>
        </Section>
      ))}
      <Section>
        <div className="py-20 sm:py-24"><Heading eyebrow="SCORING" title="How a result gets its score" sub="The same formula runs for every search, so you can reason about thresholds." /></div>
        <div className="mx-auto min-w-0 max-w-[760px] px-5 pb-20 sm:px-8"><Code lang="formula" code={`score = 0.50 × full_text_rank   (ts_rank_cd over an OR of query terms, capped at 1)
      + 0.30 × fuzzy_similarity (pg_trgm word similarity)
      + 0.20 × label_match      (1 if a query word is a label)

results = top \`limit\` rows where score ≥ \`threshold\``} /></div>
      </Section>
      <Section>
        <div className="px-5 py-14 sm:px-10"><p className="eyebrow">[ LIMITATIONS ]</p><p className="lead mt-4 max-w-[760px] !text-[17px]">Retrieval today is lexical (full-text, fuzzy and label matching), not embedding-based, so very loose paraphrases with no shared words can score low. Truth maintenance uses text similarity, so contradictory facts phrased very differently may both remain active until one is edited or deleted. Both are visible and fixable in the dashboard.</p></div>
      </Section>
      <CtaBand />
    </>
  );
}
