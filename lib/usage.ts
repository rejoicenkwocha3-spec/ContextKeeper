import 'server-only';
import { admin, HttpError } from '@/lib/supabase/admin';
import { PLANS, type PlanId } from '@/lib/plans';

export const monthStart = () => { const d = new Date(); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString(); };

export async function getPlan(ownerId: string): Promise<PlanId> {
  const { data } = await admin().from('subscriptions').select('plan, status').eq('user_id', ownerId).maybeSingle();
  if (!data || !['active', 'trialing'].includes(data.status)) return 'free';
  return (data.plan in PLANS ? data.plan : 'free') as PlanId;
}

export async function monthlyUsage(ownerId: string) {
  const { data } = await admin().from('usage_events').select('kind, units').eq('owner_id', ownerId).gte('created_at', monthStart());
  const out = { add: 0, search: 0 };
  for (const r of data ?? []) out[r.kind as 'add' | 'search'] += r.units;
  return out;
}

/** Throws 429 when the plan's monthly allowance for this request type is spent. */
export async function enforceLimit(ownerId: string, kind: 'add' | 'search') {
  const [plan, used] = await Promise.all([getPlan(ownerId), monthlyUsage(ownerId)]);
  const limit = kind === 'add' ? PLANS[plan].adds : PLANS[plan].searches;
  if (used[kind] >= limit)
    throw new HttpError(429, `Monthly ${kind === 'add' ? 'add' : 'retrieval'} limit of ${limit.toLocaleString()} reached on the ${PLANS[plan].name} plan. Upgrade in Billing.`);
}

export async function recordUsage(ownerId: string, kind: 'add' | 'search', keyId?: string | null) {
  await admin().from('usage_events').insert({ owner_id: ownerId, kind, api_key_id: keyId ?? null });
}
