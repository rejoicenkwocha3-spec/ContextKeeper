import type { Metadata } from 'next';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { getDashboard } from '@/lib/dashboard';
import { PageTitle } from '@/components/dash';
import { PAID, PLANS, checkoutUrl, type PlanId } from '@/lib/plans';
export const metadata: Metadata = { title: 'Billing' };

export default async function Billing({ searchParams }: { searchParams: Promise<{ plan?: string; success?: string }> }) {
  const sp = await searchParams;
  const { user, plan, sub } = await getDashboard();
  const highlight = PAID.includes(sp.plan as PlanId) ? (sp.plan as PlanId) : null;
  const order: PlanId[] = ['free', ...PAID];
  return (
    <>
      <PageTitle title="Billing" sub="Choose a plan. You pay on a secure Stripe page; your plan activates when Stripe confirms the payment to us." />
      <div className="card mb-6 flex flex-wrap items-center justify-between gap-4 p-5">
        <div><span className="label !mb-0">Current plan</span><p className="mt-1 text-[26px] font-medium tracking-tight">{plan.name}{plan.price ? <span className="text-[16px] font-normal text-mute"> · ${plan.price}/month</span> : null}</p>
          {sub?.current_period_end && <p className="text-[14px] text-ink/65">Current period ends {new Date(sub.current_period_end).toLocaleDateString()}</p>}</div>
        <span className="bg-lav-200 px-2.5 py-1 font-mono text-[11px] uppercase text-lav-600">{sub?.status ?? 'free'}</span>
      </div>
      {sp.success && <div role="status" className="mb-6 border border-lav-300 bg-lav-200/40 px-4 py-3 text-[14px]">Thanks. If you just paid, your plan updates as soon as Stripe confirms the payment, usually within a minute. Refresh this page to check.</div>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {order.map((id) => {
          const p = PLANS[id]; const current = id === plan.id; const url = id === 'free' ? null : checkoutUrl(id, user.id, user.email);
          return (
            <div key={id} className={`flex flex-col border bg-white p-6 ${highlight === id ? 'border-lav-600 ring-1 ring-lav-600' : 'border-line'}`}>
              <h3 className="text-[22px] font-medium tracking-tight">{p.name}</h3>
              <p className="mt-2 text-[36px] font-medium tracking-tighter">${p.price}<span className="font-mono text-[12px] font-normal text-mute"> {p.price ? '/ month' : ''}</span></p>
              <ul className="mt-5 flex-1 space-y-2.5">{p.features.map((f) => <li key={f} className="flex gap-2.5 text-[14px]"><Check size={15} className="mt-0.5 shrink-0 text-lav-600" />{f}</li>)}</ul>
              {current ? <span className="btn btn-light mt-6 cursor-default !border-lav-600">Current plan</span>
                : url ? <a href={url} className="btn btn-dark mt-6">{PLANS[plan.id].price < p.price ? 'Upgrade' : 'Switch'} to {p.name}</a>
                : id === 'free' ? <Link href="/contact" className="btn btn-light mt-6">Contact us to cancel</Link>
                : <span className="btn btn-light mt-6 cursor-not-allowed opacity-60">Unavailable</span>}
            </div>
          );
        })}
      </div>
      <p className="mt-6 max-w-[760px] text-[13px] leading-relaxed text-mute">Payments are processed by Stripe. Plan changes are applied only after Stripe sends a signed confirmation to our server, never because of a redirect. To switch plans or cancel, contact us and we will change the subscription in Stripe.</p>
    </>
  );
}
