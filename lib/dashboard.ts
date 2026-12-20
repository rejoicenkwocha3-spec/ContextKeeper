import 'server-only';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { PLANS, type PlanId } from '@/lib/plans';

const monthStart = () => { const d = new Date(); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString(); };

export async function getDashboard() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect('/login');
  const [{ data: sub }, { data: profile }, { data: usage }] = await Promise.all([
    sb.from('subscriptions').select('plan, status, current_period_end').eq('user_id', user.id).maybeSingle(),
    sb.from('profiles').select('full_name, company').eq('id', user.id).maybeSingle(),
    sb.from('usage_events').select('kind, units').gte('created_at', monthStart()).limit(100000),
  ]);
  const planId: PlanId = sub && ['active', 'trialing'].includes(sub.status) && sub.plan in PLANS ? (sub.plan as PlanId) : 'free';
  const used = { add: 0, search: 0 };
  for (const r of usage ?? []) used[r.kind as 'add' | 'search'] += r.units;
  return { sb, user, plan: PLANS[planId], sub, profile, used, setupMissing: !sub };
}
