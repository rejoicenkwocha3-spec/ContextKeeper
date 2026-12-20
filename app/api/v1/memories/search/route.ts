import { z } from 'zod';
import { handle } from '@/lib/api';
import { authenticate } from '@/lib/apikeys';
import { searchMemories } from '@/lib/memory/engine';

export const dynamic = 'force-dynamic';
const Body = z.object({
  query: z.string().min(1).max(2000),
  user_id: z.string().max(200).optional(), agent_id: z.string().max(200).optional(),
  app_id: z.string().max(200).optional(), run_id: z.string().max(200).optional(),
  limit: z.number().int().min(1).max(50).optional(), threshold: z.number().min(0).max(1).optional(),
});

export async function POST(req: Request) {
  return handle(async () => {
    const { ownerId, keyId } = await authenticate(req);
    const b = Body.parse(await req.json());
    const results = await searchMemories(ownerId, { query: b.query, scope: b, limit: b.limit, threshold: b.threshold, keyId });
    return { results };
  });
}
