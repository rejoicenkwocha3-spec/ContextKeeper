import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { admin, HttpError } from '@/lib/supabase/admin';

export const hashKey = (k: string) => createHash('sha256').update(k).digest('hex');

export function generateKey() {
  const raw = 'ck_live_' + randomBytes(24).toString('base64url');
  return { raw, prefix: raw.slice(0, 12), hash: hashKey(raw) };
}

/** Resolve `Authorization: Bearer ck_live_…` (or `X-API-Key`) to the owning account. */
export async function authenticate(req: Request): Promise<{ ownerId: string; keyId: string }> {
  const h = req.headers.get('authorization') ?? '';
  const raw = (h.toLowerCase().startsWith('bearer ') ? h.slice(7) : req.headers.get('x-api-key') ?? '').trim();
  if (!raw.startsWith('ck_live_')) throw new HttpError(401, 'Missing or malformed API key. Send "Authorization: Bearer ck_live_…".');
  const { data } = await admin().from('api_keys').select('id, owner_id, revoked_at').eq('key_hash', hashKey(raw)).maybeSingle();
  if (!data || data.revoked_at) throw new HttpError(401, 'Invalid or revoked API key.');
  void admin().from('api_keys').update({ last_used_at: new Date().toISOString() }).eq('id', data.id);
  return { ownerId: data.owner_id, keyId: data.id };
}
