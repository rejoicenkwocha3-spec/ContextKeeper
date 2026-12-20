export type PlanId = 'free' | 'starter' | 'pro' | 'scale';

export interface Plan {
  id: PlanId;
  name: string;
  price: number; // USD per month
  blurb: string;
  adds: number; // add requests / month
  searches: number; // retrieval requests / month
  keys: number; // max active API keys
  link?: string; // Stripe Payment Link (test mode links supplied by the owner)
  features: string[];
}

export const PLANS: Record<PlanId, Plan> = {
  free: {
    id: 'free', name: 'Free', price: 0,
    blurb: 'For developers building and testing.',
    adds: 500, searches: 1000, keys: 2,
    features: ['Unlimited end users', '500 add requests / month', '1,000 retrievals / month', '2 API keys', 'Community support'],
  },
  starter: {
    id: 'starter', name: 'Starter', price: 47,
    blurb: 'For the first product in production.',
    adds: 10000, searches: 25000, keys: 5,
    link: process.env.NEXT_PUBLIC_STRIPE_LINK_STARTER,
    features: ['Everything in Free', '10,000 add requests / month', '25,000 retrievals / month', '5 API keys', 'Email support'],
  },
  pro: {
    id: 'pro', name: 'Pro', price: 57,
    blurb: 'For teams shipping several agents.',
    adds: 50000, searches: 100000, keys: 15,
    link: process.env.NEXT_PUBLIC_STRIPE_LINK_PRO,
    features: ['Everything in Starter', '50,000 add requests / month', '100,000 retrievals / month', '15 API keys', 'Full audit history', 'Priority email support'],
  },
  scale: {
    id: 'scale', name: 'Scale', price: 97,
    blurb: 'For high-volume agent fleets.',
    adds: 250000, searches: 500000, keys: 50,
    link: process.env.NEXT_PUBLIC_STRIPE_LINK_SCALE,
    features: ['Everything in Pro', '250,000 add requests / month', '500,000 retrievals / month', '50 API keys', 'Support with a 1-business-day reply'],
  },
};

export const PAID: PlanId[] = ['starter', 'pro', 'scale'];

/** Map the amount charged (in cents) back to a plan when a webhook has no other hint. */
export function planFromAmount(cents: number | null | undefined): PlanId | null {
  if (cents == null) return null;
  for (const id of PAID) if (PLANS[id].price * 100 === cents) return id;
  return null;
}

/** Build the Stripe Payment Link URL with identifiers so the webhook can match the payer. */
export function checkoutUrl(plan: PlanId, userId: string, email?: string | null): string | null {
  const link = PLANS[plan].link;
  if (!link) return null;
  const u = new URL(link);
  u.searchParams.set('client_reference_id', userId);
  if (email) u.searchParams.set('prefilled_email', email);
  return u.toString();
}
