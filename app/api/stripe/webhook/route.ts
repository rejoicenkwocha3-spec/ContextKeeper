import { NextResponse } from 'next/server';
import { admin } from '@/lib/supabase/admin';
import { planFromAmount } from '@/lib/plans';
import { verifyStripeSignature } from '@/lib/stripe';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: 'STRIPE_WEBHOOK_SECRET not configured' }, { status: 503 });
  const raw = await req.text();
  if (!verifyStripeSignature(raw, req.headers.get('stripe-signature'), secret))
    return NextResponse.json({ error: 'Bad signature' }, { status: 400 });

  const event = JSON.parse(raw);
  const db = admin();

  if (event.type === 'checkout.session.completed') {
    const s = event.data.object;
    if (s.payment_status !== 'paid' && s.payment_status !== 'no_payment_required') return NextResponse.json({ received: true });
    const userId: string | undefined = s.client_reference_id;
    const plan = planFromAmount(s.amount_total);
    if (!userId || !plan) return NextResponse.json({ received: true, ignored: 'no matching user or plan' });
    await db.from('subscriptions').upsert({
      user_id: userId, plan, status: 'active', stripe_customer_id: s.customer ?? null,
      stripe_subscription_id: s.subscription ?? null, updated_at: new Date().toISOString(),
    });
  } else if (event.type === 'customer.subscription.deleted' || event.type === 'customer.subscription.updated') {
    const sub = event.data.object;
    const active = ['active', 'trialing'].includes(sub.status);
    const q = db.from('subscriptions').update({
      status: active ? 'active' : 'canceled', ...(active ? {} : { plan: 'free' }),
      current_period_end: sub.current_period_end ? new Date(sub.current_period_end * 1000).toISOString() : null,
      updated_at: new Date().toISOString(),
    }).eq('stripe_subscription_id', sub.id);
    await q;
  }
  return NextResponse.json({ received: true });
}
