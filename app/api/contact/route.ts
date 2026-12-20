import { z } from 'zod';
import { handle } from '@/lib/api';
import { admin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
const Body = z.object({ name: z.string().min(1).max(120), email: z.string().email().max(200), company: z.string().max(160).optional(), message: z.string().min(5).max(4000), website: z.string().max(0).optional() });

export async function POST(req: Request) {
  return handle(async () => {
    const b = Body.parse(await req.json());
    if (b.website) return { ok: true }; // honeypot
    const { error } = await admin().from('contact_requests').insert({ name: b.name, email: b.email, company: b.company ?? null, message: b.message });
    if (error) throw new Error(error.message);
    return { ok: true };
  }, 201);
}
