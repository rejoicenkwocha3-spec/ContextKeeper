import Link from 'next/link';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { getDashboard } from '@/lib/dashboard';
import { Empty, Meter, PageTitle, Stat } from '@/components/dash';

export default async function Overview() {
  const { sb, plan, used, profile, user } = await getDashboard();
  const [{ count: active }, { count: total }, { count: keys }, { data: recent }] = await Promise.all([
    sb.from('memories').select('id', { count: 'exact', head: true }).eq('status', 'active'),
    sb.from('memories').select('id', { count: 'exact', head: true }),
    sb.from('api_keys').select('id', { count: 'exact', head: true }).is('revoked_at', null),
    sb.from('memory_history').select('id, event, new_content, old_content, actor, created_at').order('created_at', { ascending: false }).limit(8),
  ]);
  const near = used.add / plan.adds >= 0.8 || used.search / plan.searches >= 0.8;
  const name = profile?.full_name || user.email?.split('@')[0];
  return (
    <>
      <PageTitle title={`Welcome, ${name}`} sub="Here is what your agents have stored and how much of your plan you have used this month." />
      {near && plan.id !== 'scale' && (
        <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-coral/40 bg-coral/10 px-4 py-3 text-[14px]"><span className="flex items-center gap-2"><AlertTriangle size={16} className="text-coral" /> You have used over 80% of a monthly allowance.</span><Link href="/dashboard/billing" className="font-medium underline">Upgrade</Link></div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Active memories" value={(active ?? 0).toLocaleString()} />
        <Stat label="Total stored" value={(total ?? 0).toLocaleString()} />
        <Stat label="Active API keys" value={keys ?? 0} />
        <Stat label="Plan" value={plan.name} />
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Meter label="Adds this month" used={used.add} limit={plan.adds} />
        <Meter label="Retrievals this month" used={used.search} limit={plan.searches} />
      </div>
      {!keys && (
        <div className="card mt-6 flex flex-wrap items-center justify-between gap-4 p-6">
          <div><h2 className="text-[20px] font-medium tracking-tight">Create your first API key</h2><p className="mt-1 text-[15px] text-ink/65">You need a key to call the API from your agent.</p></div>
          <Link href="/dashboard/keys" className="btn btn-dark">Create key <ArrowRight size={15} /></Link>
        </div>
      )}
      <h2 className="mb-3 mt-10 text-[20px] font-medium tracking-tight">Recent activity</h2>
      {recent?.length ? (
        <div className="card divide-y divide-line">{recent.map((h) => (
          <div key={h.id} className="flex items-start gap-4 px-5 py-4">
            <span className={`mt-0.5 w-[88px] shrink-0 px-2 py-0.5 text-center font-mono text-[11px] ${h.event === 'DELETE' ? 'bg-coral/15 text-coral' : h.event === 'ADD' ? 'bg-lav-200 text-lav-600' : 'bg-line text-ink'}`}>{h.event}</span>
            <p className="min-w-0 flex-1 break-words text-[15px]">{h.new_content ?? h.old_content}</p>
            <time className="shrink-0 font-mono text-[11px] text-mute">{new Date(h.created_at).toLocaleString()}</time>
          </div>))}</div>
      ) : <Empty>No activity yet. Add a memory from the <Link href="/dashboard/playground" className="underline">Playground</Link> or through the API.</Empty>}
    </>
  );
}
