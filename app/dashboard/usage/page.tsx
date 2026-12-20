import type { Metadata } from 'next';
import { getDashboard } from '@/lib/dashboard';
import { Meter, PageTitle } from '@/components/dash';
import { UsageChart } from '@/components/UsageChart';
export const metadata: Metadata = { title: 'Usage' };

export default async function Usage() {
  const { sb, plan, used } = await getDashboard();
  const since = new Date(Date.now() - 29 * 864e5); since.setUTCHours(0, 0, 0, 0);
  const { data } = await sb.from('usage_events').select('kind, units, created_at').gte('created_at', since.toISOString()).limit(100000);
  const days = new Map<string, { day: string; add: number; search: number }>();
  for (let i = 0; i < 30; i++) { const d = new Date(since.getTime() + i * 864e5); const k = d.toISOString().slice(0, 10); days.set(k, { day: k.slice(5), add: 0, search: 0 }); }
  for (const r of data ?? []) { const row = days.get(r.created_at.slice(0, 10)); if (row) row[r.kind as 'add' | 'search'] += r.units; }
  const now = new Date(); const reset = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
  return (
    <>
      <PageTitle title="Usage" sub={`Allowances reset on ${reset.toLocaleDateString(undefined, { day: 'numeric', month: 'long', timeZone: 'UTC' })} (UTC). You are on the ${plan.name} plan.`} />
      <div className="grid gap-4 md:grid-cols-2"><Meter label="Adds this month" used={used.add} limit={plan.adds} /><Meter label="Retrievals this month" used={used.search} limit={plan.searches} /></div>
      <h2 className="mb-3 mt-10 text-[20px] font-medium tracking-tight">Last 30 days</h2>
      <div className="card p-5"><UsageChart data={[...days.values()]} /></div>
    </>
  );
}
