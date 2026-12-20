import { z } from 'zod';
import { handle } from '@/lib/api';
import { authenticate } from '@/lib/apikeys';
import { admin, HttpError } from '@/lib/supabase/admin';
import { deleteMemory, updateMemory } from '@/lib/memory/engine';

export const dynamic = 'force-dynamic';
type Ctx = { params: Promise<{ id: string }> };
const uuid = z.string().uuid();

export async function GET(req: Request, { params }: Ctx) {
  return handle(async () => {
    const { ownerId } = await authenticate(req);
    const id = uuid.parse((await params).id);
    const { data } = await admin().from('memories').select('*').eq('id', id).eq('owner_id', ownerId).maybeSingle();
    if (!data) throw new HttpError(404, 'Memory not found.');
    const { data: history } = await admin().from('memory_history').select('event, old_content, new_content, created_at').eq('memory_id', id).eq('owner_id', ownerId).order('created_at');
    return { ...data, owner_id: undefined, fts: undefined, history };
  });
}
export async function PUT(req: Request, { params }: Ctx) {
  return handle(async () => {
    const { ownerId } = await authenticate(req);
    const id = uuid.parse((await params).id);
    const { content } = z.object({ content: z.string().min(1).max(2000) }).parse(await req.json());
    await updateMemory(ownerId, id, content);
    return { id, content };
  });
}
export async function DELETE(req: Request, { params }: Ctx) {
  return handle(async () => {
    const { ownerId } = await authenticate(req);
    await deleteMemory(ownerId, uuid.parse((await params).id));
    return { deleted: true };
  });
}
