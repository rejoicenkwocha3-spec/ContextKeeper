import { createHmac, timingSafeEqual } from 'node:crypto';

/** Verifies Stripe's `Stripe-Signature` header (HMAC-SHA256 over `${t}.${rawBody}`, 5 min tolerance). */
export function verifyStripeSignature(raw: string, header: string | null, secret: string, now = Date.now() / 1000) {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(',').map((p) => p.split('=') as [string, string]));
  const t = Number(parts.t);
  if (!t || Math.abs(now - t) > 300) return false;
  const expected = createHmac('sha256', secret).update(`${t}.${raw}`).digest('hex');
  return header.split(',').filter((p) => p.startsWith('v1=')).some((p) => {
    const sig = p.slice(3);
    return sig.length === expected.length && timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  });
}
