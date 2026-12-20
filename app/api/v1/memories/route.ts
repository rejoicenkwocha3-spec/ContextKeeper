import { z } from 'zod';
import { handle } from '@/lib/api';
import { authenticate } from '@/lib/apikeys';
import { addMemory } from '@/lib/memory/engine';
import { admin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
const scope = { user_id: z.string().max(200).optional(), agent_id: z.string().max(200).optional(), app_id: z.string().max(200).optional(), run_id: z.string().max(200).optional() };

const Add = z.object({
  text: z.string().min(1).max(20000).optional(),
  messages: z.array(z.object({ role: z.string(), content: z.string().max(20000) })).max(100).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  infer: z.boolean().optional(),
  ...scope,
}).refine((b) => b.text || b.messages?.length, { message: 'Provide "text" or "messages".' });

export async function POST(req: Request) {
  return handle(async () => {
    const { ownerId, keyId } = await authenticate(req);
    const b = Add.parse(await req.json());
    const text = b.text ?? b.messages!.filter((m) => m.role === 'user').map((m) => m.content).join('\n');
    return addMemory(ownerId, { text, scope: b, metadata: b.metadata, infer: b.infer, keyId });
  }, 201);
}

export async function GET(req: Request) {
  return handle(async () => {
    const { ownerId } = await authenticate(req);
    const u = new URL(req.url).searchParams;
    let q = admin().from('memories').select('id, content, labels, metadata, user_id, agent_id, app_id, run_id, created_at, updated_at')
      .eq('owner_id', ownerId).eq('status', 'active').order('created_at', { ascending: false })
      .limit(Math.min(Number(u.get('limit')) || 50, 200));
    for (const k of ['user_id', 'agent_id', 'app_id', 'run_id'] as const) if (u.get(k)) q = q.eq(k, u.get(k)!);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return { results: data };
  });
}
