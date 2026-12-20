import type { Metadata } from 'next';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { CtaBand, Heading, PageHero, Section } from '@/components/ui';
import { Faq } from '@/components/Interactive';
import { PLANS, type PlanId } from '@/lib/plans';

export const metadata: Metadata = { title: 'Pricing', description: 'Start free. Upgrade when your agents need more memory.' };

const order: PlanId[] = ['free', 'starter', 'pro', 'scale'];
const rows: [string, (p: (typeof PLANS)[PlanId]) => string][] = [
  ['Price', (p) => (p.price ? `$${p.price} / month` : 'Free')],
  ['End users', () => 'Unlimited'],
  ['Add requests / month', (p) => p.adds.toLocaleString()],
  ['Retrieval requests / month', (p) => p.searches.toLocaleString()],
  ['API keys', (p) => String(p.keys)],
  ['Audit history', (p) => (p.id === 'free' || p.id === 'starter' ? 'Last 30 days' : 'Full')],
  ['Support', (p) => ({ free: 'Community', starter: 'Email', pro: 'Priority email', scale: '1 business day' })[p.id]],
];

export default function Pricing() {
  return (
    <>
      <PageHero eyebrow="PRICING" title="Plans for every stage" sub="Start free. Upgrade when your agents need more memory." />
      <Section>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4">
          {order.map((id) => {
            const p = PLANS[id]; const hot = id === 'pro';
            return (
              <div key={id} className={`flex flex-col border-b border-line p-8 sm:border-r lg:border-b-0 lg:last:border-r-0 ${hot ? 'bg-dark text-white' : 'bg-white'}`}>
                <div className="flex items-center justify-between"><h3 className="text-[24px] font-medium tracking-tight">{p.name}</h3>{hot && <span className="bg-lav-300 px-2 py-0.5 font-mono text-[11px] uppercase text-dark">Popular</span>}</div>
                <p className={`mt-2 min-h-[48px] text-[15px] ${hot ? 'text-white/60' : 'text-ink/60'}`}>{p.blurb}</p>
                <div className="mt-6 flex items-baseline gap-1"><span className="text-[52px] font-medium leading-none tracking-tighter">${p.price}</span><span className={`font-mono text-[12px] ${hot ? 'text-white/50' : 'text-mute'}`}>{p.price ? '/ month' : 'forever'}</span></div>
                <Link href={id === 'free' ? '/signup' : `/signup?plan=${id}`} className={`btn mt-8 ${hot ? 'btn-lav' : id === 'free' ? 'btn-light' : 'btn-dark'}`}>{id === 'free' ? 'Get started' : `Choose ${p.name}`}</Link>
                <ul className="mt-8 space-y-3.5">{p.features.map((f) => <li key={f} className="flex gap-3 text-[15px]"><Check size={17} className={`mt-0.5 shrink-0 ${hot ? 'text-lav-300' : 'text-lav-600'}`} />{f}</li>)}</ul>
              </div>
            );
          })}
        </div>
      </Section>
      <Section>
        <div className="py-20 sm:py-24"><Heading eyebrow="COMPARE PLANS" title="Every detail, side by side" /></div>
        <div className="overflow-x-auto border-t border-line bg-white">
          <table className="w-full min-w-[760px] text-left">
            <thead><tr className="font-mono text-[12px] uppercase text-mute"><th className="px-6 py-5 font-normal">Feature</th>{order.map((id) => <th key={id} className="px-6 py-5 font-normal text-ink">{PLANS[id].name}</th>)}</tr></thead>
            <tbody>{rows.map(([label, f]) => (
              <tr key={label} className="border-t border-line"><td className="px-6 py-5 text-[16px]">{label}</td>{order.map((id) => <td key={id} className="px-6 py-5 text-[16px] text-ink/75">{f(PLANS[id])}</td>)}</tr>))}
              {(['Hybrid retrieval', 'Include / exclude rules', 'Truth maintenance', 'Dashboard & playground'] as const).map((f) => (
                <tr key={f} className="border-t border-line"><td className="px-6 py-5 text-[16px]">{f}</td>{order.map((id) => <td key={id} className="px-6 py-5"><Check size={18} className="text-lav-600" /></td>)}</tr>))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section>
        <div className="py-20 sm:py-24"><Heading eyebrow="FAQ" title="Questions about pricing?" /></div>
        <Faq items={[
          { q: 'What counts as an add or a retrieval?', a: 'One call to the add endpoint is one add, however many facts it produces. One call to the search endpoint is one retrieval. Listing, reading, editing and deleting memories do not count.' },
          { q: 'What happens when I reach a limit?', a: 'The API returns a 429 error explaining which limit was reached. Nothing is deleted. Limits reset at the start of each calendar month (UTC), or you can upgrade at any time.' },
          { q: 'How do I upgrade or cancel?', a: 'Open Billing in your dashboard and choose a plan. You pay on a secure Stripe page. Your plan is activated when Stripe confirms the payment to us, which normally takes a few seconds. To cancel, contact us and we will cancel the subscription.' },
          { q: 'Do you charge per end user?', a: 'No. End users are unlimited on every plan; only add and retrieval volume is metered.' },
          { q: 'Need higher limits or a contract?', a: 'Contact us with your expected volume and we will put together a custom plan.' },
        ]} />
      </Section>
      <CtaBand title="Start free, upgrade when you need to" />
    </>
  );
}
