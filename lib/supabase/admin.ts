import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cached: SupabaseClient | null = null;
/** Service-role client. Server only — never import from client components. */
export function admin(): SupabaseClient {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new HttpError(503, 'SUPABASE_SERVICE_ROLE_KEY is not configured on the server.');
  cached ??= createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return cached;
}

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
