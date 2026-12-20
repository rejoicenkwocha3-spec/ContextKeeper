import Link from 'next/link';
import { ArrowRight, History, KeyRound, LineChart, Network, ScrollText, ShieldCheck, Split, X, Check, Gauge, SlidersHorizontal, Layers } from 'lucide-react';
import { CtaBand, CtaLink, Eyebrow, Heading, Section } from '@/components/ui';
import { BigTabs, CodeTabs, ProgressAccordion } from '@/components/Interactive';
import { SNIPPETS } from '@/lib/snippets';
import { USE_CASES } from '@/lib/site';
import { Logo } from '@/components/Logo';

const stats: [string, string][] = [['4', 'Identity scopes'], ['3', 'Retrieval signals'], ['1', 'REST API']];

const problems = [
  { icon: LineChart, t: 'Every call pays for old history', d: 'Token cost grows with everything remembered rather than what the current request needs.' },
  { icon: Split, t: 'Memory gets mixed or trapped', d: "Without identity scopes, one user's context leaks into another's or stays locked inside one tool." },
  { icon: History, t: 'Old facts keep looking current', d: 'A memory system has to keep facts current, not just retrieve similar chunks.' },
];

const steps = [
  { n: '01', k: 'EXTRACT', t: 'Turn interactions into memory', d: 'A single pass creates compact memories from conversations, actions and confirmed outcomes.',
    pts: ['Reads raw text or chat messages', 'Writes short third-person facts', 'Adds labels such as travel or billing'] },
  { n: '02', k: 'SCOPE', t: 'Tag each memory with an identity', d: 'Each memory is stored against a user, agent, app or session ID.',
    pts: ['user_id, agent_id, app_id, run_id', 'Every read and write is filtered by scope', 'At least one scope is required on every call'] },
  { n: '03', k: 'RETRIEVE', t: 'Assemble context for this request', d: 'Semantic, keyword and entity signals are fused so you get what matters for this request, not the whole history.',
    pts: ['Full-text, fuzzy and label matching', 'Relevance score from 0 to 1 per memory', 'Hard cap on results per call'] },
];

const control = [
  { label: 'CONTROL', title: 'You decide what becomes memory.', body: 'Custom instructions and categories set what ContextKeeper includes, excludes and labels before anything is stored.',
    detail: ['Include: topics worth remembering', 'Exclude: topics that are never stored', 'Labels: the categories you filter by'] },
  { label: 'IDENTITY & SCOPE', title: 'Keep every memory inside the right boundary.', body: "Every search is filtered by user, agent, app and session, so one user's memories never reach another user's response.",
    detail: ['user_id: one end user', 'agent_id: one agent persona', 'app_id: one product surface', 'run_id: one session or run'] },
  { label: 'TRUTH MAINTENANCE', title: 'Context that stays correct over time.', body: 'When a fact changes, ContextKeeper keeps the history and retrieval returns the current value.',
    detail: ['New fact replaces the old one in search', 'The old version stays in audit history', 'Exact duplicates are never stored twice'] },
].map((c) => ({ ...c, detail: (
  <div className="border border-line bg-white p-6">
    <p className="font-mono text-[12px] text-mute">{c.label.toLowerCase().replace(/ & /g, '_')}</p>
    <ul className="mt-4 space-y-3">{c.detail.map((d) => <li key={d} className="flex gap-3 text-[16px]"><Check size={18} className="mt-0.5 shrink-0 text-lav-600" />{d}</li>)}</ul>
  </div>) }));

const compare: [string, string, string, string][] = [
  ['Time to first value', 'Weeks of glue', 'Months of engineering', 'Same day'],
  ['Intelligent extraction', 'Stores raw chunks', 'You build it', 'Decides what matters'],
  ['Identity scopes', 'None', 'DIY', 'User, agent, app, session'],
  ['Lifecycle behavior', 'Overwrites', 'Rarely built', 'Managed'],
  ['Bounded injection', 'Returns top-k chunks', 'You tune it', 'Only what the request needs'],
  ['Ongoing maintenance', 'Medium', 'High, and permanent', 'Managed'],
];

const trust = [
  { icon: ShieldCheck, t: 'Row-level isolation', d: 'Every table is protected by Postgres Row Level Security. An account can only ever read its own rows.' },
  { icon: KeyRound, t: 'Hashed API keys', d: 'Keys are shown once and stored only as SHA-256 hashes. Revoke any key instantly from the dashboard.' },
  { icon: ScrollText, t: 'Complete audit history', d: 'Every add, update, supersede and delete is written to a history log you can inspect per memory.' },
];

const dev = [
  { icon: Network, t: 'Simple REST API', d: 'Add, search, update and delete with plain HTTPS and JSON. Nothing to install.' },
  { icon: SlidersHorizontal, t: 'Dashboard', d: 'Browse, edit and test memories, and set your include and exclude rules without code.' },
  { icon: Gauge, t: 'Usage and limits', d: 'Monthly add and retrieval counters per plan, visible at all times and enforced by the API.' },
  { icon: Layers, t: 'Per-service keys', d: 'Create a key for each service or environment and revoke one without touching the others.' },
];

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="border-b border-line bg-white">
        <div className="frame dots relative overflow-hidden px-5 pb-20 pt-20 text-center sm:px-8 sm:pb-28 sm:pt-28">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_45%,rgba(203,178,255,.55),transparent_70%)]" />
          <div className="relative mx-auto max-w-[1000px]">
            <div className="rise mx-auto mb-8 flex w-fit items-center gap-3 border border-line bg-white px-3.5 py-1.5 font-mono text-[12px] uppercase"><span className="h-2 w-2 bg-lav-600" />The memory layer for AI agents</div>
            <h1 className="h1 rise [animation-delay:80ms]">Give your AI agent a memory for every user.</h1>
            <p className="lead rise mx-auto mt-7 max-w-[640px] [animation-delay:160ms]">ContextKeeper remembers each user across sessions and returns only what the next response needs.</p>
            <div className="rise mt-10 flex flex-col items-center justify-center gap-3 [animation-delay:240ms] sm:flex-row">
              <Link href="/signup" className="btn btn-dark">Get started</Link>
              <Link href="/login" className="btn btn-light">Sign in</Link>
            </div>
            <p className="rise mt-6 font-mono text-[12px] uppercase text-mute [animation-delay:300ms]">Free to start · No credit card required</p>
          </div>
        </div>
        <div className="frame grid grid-cols-3 border-t border-line">
          {stats.map(([n, l]) => (
            <div key={l} className="border-r border-line px-3 py-6 text-center last:border-r-0">
              <div className="text-[32px] font-medium tracking-tight sm:text-[40px]">{n}</div>
              <div className="eyebrow mt-1">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* WORKS WITH */}
      <Section className="bg-white">
        <div className="px-5 py-14 text-center sm:px-8">
          <p className="eyebrow">Works with any stack that can make an HTTPS call</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-5 text-[22px] font-semibold tracking-tight text-ink/35 sm:text-[26px]">
            {['Python', 'TypeScript', 'Node.js', 'Next.js', 'Go', 'cURL', 'Ruby'].map((l) => <span key={l}>{l}</span>)}
          </div>
        </div>
      </Section>

      {/* PROBLEM */}
      <Section dark>
        <div className="px-5 pb-16 pt-24 sm:px-8 sm:pt-32">
          <Eyebrow light>THE PROBLEM</Eyebrow>
          <h2 className="h2 mx-auto mt-6 max-w-[1000px] text-center">Context stuffing gets expensive before it gets intelligent.</h2>
        </div>
        <div className="grid border-t border-white/10 md:grid-cols-3">
          {problems.map((p) => (
            <div key={p.t} className="border-b border-white/10 p-8 sm:p-10 md:border-b-0 md:border-r md:last:border-r-0">
              <div className="flex h-14 w-14 items-center justify-center bg-coral text-white"><p.icon size={26} strokeWidth={1.6} /></div>
              <h3 className="mt-16 text-[26px] font-medium tracking-tight">{p.t}</h3>
              <p className="mt-4 text-[18px] leading-relaxed text-white/55">{p.d}</p>
            </div>
          ))}
        </div>
        <div className="h-16 border-t border-white/10" />
      </Section>

      {/* HOW IT WORKS */}
      <Section>
        <div className="px-5 py-20 sm:px-8 sm:py-28">
          <Eyebrow>HOW IT WORKS</Eyebrow>
          <h2 className="h2 mt-6 text-center">Extract. Scope. Retrieve.</h2>
        </div>
        {steps.map((s) => (
          <div key={s.k} className="grid border-t border-line lg:grid-cols-2">
            <div className="flex flex-col justify-center px-5 py-14 sm:px-10 sm:py-20">
              <p className="eyebrow">[ {s.n} {s.k} ]</p>
              <h3 className="h3 mt-6">{s.t}</h3>
              <p className="lead mt-4 max-w-[480px] !text-[18px]">{s.d}</p>
            </div>
            <div className="dots flex items-center border-t border-line bg-paper px-5 py-12 sm:px-10 lg:border-l lg:border-t-0">
              <div className="w-full max-w-[520px] border border-line bg-white p-7">
                <div className="flex items-baseline justify-between"><span className="text-[56px] font-medium leading-none tracking-tighter text-lav-400">{s.n}</span><span className="eyebrow">{s.k}</span></div>
                <ul className="mt-7 space-y-3.5">{s.pts.map((p) => <li key={p} className="flex gap-3 text-[16px]"><Check size={18} className="mt-0.5 shrink-0 text-lav-600" />{p}</li>)}</ul>
              </div>
            </div>
          </div>
        ))}
      </Section>

      {/* GET STARTED */}
      <Section>
        <div className="py-20 sm:py-28">
          <Heading eyebrow="GET STARTED" title={<>Choose your integration path.<br />Set it up within minutes.</>} sub="Build it into your product, manage it from the dashboard, or roll it out across a team." />
        </div>
        <BigTabs tabs={[
          { label: 'SDK & API', body: (
            <div className="grid grid-cols-[minmax(0,1fr)] gap-10 px-5 py-14 sm:px-10 lg:grid-cols-[1fr_1.3fr] [&>*]:min-w-0">
              <div><p className="eyebrow">[ BUILD INTO YOUR PRODUCT ]</p><h3 className="h3 mt-6">Add memory to your product</h3>
                <p className="lead mt-4 !text-[18px]">Store what each user says, scope it by user ID and retrieve it with Python, TypeScript or REST.</p>
                <div className="mt-8"><CtaLink href="/docs#quickstart">Open the quickstart</CtaLink></div></div>
              <CodeTabs tabs={[{ label: 'REST', code: SNIPPETS.rest }, { label: 'TypeScript', code: SNIPPETS.ts }, { label: 'Python', code: SNIPPETS.py }]} />
            </div>) },
          { label: 'Dashboard', body: (
            <div className="grid gap-10 px-5 py-14 sm:px-10 md:grid-cols-3">
              {[['Browse and edit', 'Search every stored memory, correct a wrong one, or delete it. Each change is logged.'], ['Test retrieval', 'Run a query against any user and see exactly which memories come back, and with what score.'], ['Set the rules', 'Choose what to include, exclude and label, without redeploying anything.']].map(([t, d]) => (
                <div key={t}><h3 className="h3">{t}</h3><p className="lead mt-3 !text-[17px]">{d}</p></div>))}
              <div className="md:col-span-3"><CtaLink href="/signup">Create your account</CtaLink></div>
            </div>) },
          { label: 'Team rollout', body: (
            <div className="grid gap-10 px-5 py-14 sm:px-10 md:grid-cols-3">
              {[['One key per service', 'Give each service or environment its own API key so usage stays traceable.'], ['Revoke instantly', 'Rotate or revoke a key from the dashboard. Other services keep running.'], ['Watch usage', 'Monthly add and retrieval counters show where volume is coming from before you hit a limit.']].map(([t, d]) => (
                <div key={t}><h3 className="h3">{t}</h3><p className="lead mt-3 !text-[17px]">{d}</p></div>))}
              <div className="md:col-span-3"><CtaLink href="/pricing">See plans</CtaLink></div>
            </div>) },
        ]} />
      </Section>

      {/* PRODUCTION MEMORY */}
      <Section>
        <div className="py-20 sm:py-28"><Heading eyebrow="PRODUCTION MEMORY SYSTEM" title={<>Memory that stays controlled, isolated and correct.</>} /></div>
        <ProgressAccordion items={control} />
        <div className="h-14" />
      </Section>

      {/* BOUNDED */}
      <Section dark>
        <div className="py-20 sm:py-28"><Heading light eyebrow="DESIGNED TO STAY SMALL" title="Bounded by design" sub="Retrieval returns a ranked handful of memories, never the whole history, so the prompt stays small as the memory grows." /></div>
        <div className="grid border-t border-white/10 sm:grid-cols-3">
          {[['≤ 50', 'Memories per retrieval call', 'The default is 10. Raise or lower it per request with limit.'], ['0 – 1', 'Relevance score on every hit', 'Filter noise with a threshold so weak matches never reach the prompt.'], ['3', 'Signals fused into one rank', 'Full-text, fuzzy text and label matching are combined into a single score.']].map(([n, t, d]) => (
            <div key={t} className="border-b border-white/10 p-8 sm:border-b-0 sm:border-r sm:p-10 sm:last:border-r-0">
              <div className="text-[56px] font-medium leading-none tracking-tighter text-lav-300">{n}</div>
              <h3 className="mt-6 text-[20px] font-medium">{t}</h3><p className="mt-2 text-[16px] leading-relaxed text-white/55">{d}</p>
            </div>))}
        </div>
        <div className="border-t border-white/10 px-5 py-8 text-center sm:px-8"><Link href="/how-it-works" className="group inline-flex items-center gap-2 font-mono text-[13px] uppercase text-lav-300 hover:text-white">See how retrieval works<ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></Link></div>
      </Section>

      {/* USE CASES */}
      <Section>
        <div className="py-20 sm:py-28"><Heading eyebrow="USE CASES" title="Built for products that talk to people" /></div>
        <div className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-5">
          {USE_CASES.map((u, i) => (
            <Link key={u.slug} href={`/use-cases/${u.slug}`} className="group border-b border-line bg-white p-7 transition-colors hover:bg-lav-200/40 sm:border-r lg:border-b-0 lg:last:border-r-0">
              <span className="font-mono text-[12px] text-mute">0{i + 1}</span>
              <h3 className="mt-14 text-[22px] font-medium tracking-tight">{u.name}</h3>
              <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[12px] uppercase text-lav-600">Explore <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </Section>

      {/* COMPARE */}
      <Section>
        <div className="py-20 sm:py-28"><Heading eyebrow="WHY CONTEXTKEEPER" title={<>A vector store retrieves text.<br />ContextKeeper assembles the context that matters.</>} /></div>
        <div className="overflow-x-auto border-t border-line">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead><tr className="font-mono text-[12px] uppercase text-mute">
              <th className="w-1/4 px-6 py-5 font-normal">Capability</th><th className="w-1/4 px-6 py-5 font-normal text-ink">ContextKeeper</th><th className="w-1/4 px-6 py-5 font-normal">Raw vector DB</th><th className="w-1/4 px-6 py-5 font-normal">Build in-house</th></tr></thead>
            <tbody>{compare.map(([c, v, b, us]) => (
              <tr key={c} className="border-t border-line">
                <td className="px-6 py-7 text-[17px]">{c}</td>
                <td className="bg-dark px-6 py-7 text-[17px] text-white"><span className="flex items-center gap-3"><Check size={18} className="shrink-0 text-lav-300" />{us}</span></td>
                <td className="px-6 py-7 text-[17px] text-ink/65"><span className="flex items-center gap-3"><X size={16} className="shrink-0 text-coral" />{v}</span></td>
                <td className="px-6 py-7 text-[17px] text-ink/65"><span className="flex items-center gap-3"><X size={16} className="shrink-0 text-coral" />{b}</span></td>
              </tr>))}</tbody>
          </table>
        </div>
      </Section>

      {/* SECURITY */}
      <Section>
        <div className="py-20 sm:py-28"><Heading eyebrow="SECURITY" title="Isolated by default and ready for your security review." sub="Controls that are built into the product today, not badges." /></div>
        <div className="grid border-t border-line md:grid-cols-3">
          {trust.map((t) => (
            <div key={t.t} className="border-b border-line bg-white p-8 sm:p-10 md:border-b-0 md:border-r md:last:border-r-0">
              <t.icon size={30} strokeWidth={1.5} className="text-lav-600" />
              <h3 className="mt-10 text-[24px] font-medium tracking-tight">{t.t}</h3><p className="mt-3 text-[17px] leading-relaxed text-ink/65">{t.d}</p>
            </div>))}
        </div>
        <div className="flex flex-col items-center justify-between gap-4 border-t border-line px-5 py-7 sm:flex-row sm:px-10">
          <p className="text-[16px] text-ink/70">Need a security questionnaire or a custom agreement?</p>
          <Link href="/contact" className="btn btn-light">Contact us</Link>
        </div>
      </Section>

      {/* EVERYTHING IN ONE PLACE */}
      <Section>
        <div className="py-20 sm:py-28"><Heading eyebrow="DEVELOPER EXPERIENCE" title="Everything you need to run memory in production." /></div>
        <div className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">
          {dev.map((d) => (
            <div key={d.t} className="border-b border-line bg-white p-8 sm:border-r lg:border-b-0 lg:last:border-r-0">
              <d.icon size={26} strokeWidth={1.5} className="text-lav-600" /><h3 className="mt-12 text-[22px] font-medium tracking-tight">{d.t}</h3><p className="mt-3 text-[16px] leading-relaxed text-ink/65">{d.d}</p>
            </div>))}
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
