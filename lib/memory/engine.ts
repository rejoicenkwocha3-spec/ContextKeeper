import 'server-only';
import { admin, HttpError } from '@/lib/supabase/admin';
import { decide } from './rules';
import { extractMemories } from './extract';
import { enforceLimit, recordUsage } from '@/lib/usage';

export interface Scope { user_id?: string | null; agent_id?: string | null; app_id?: string | null; run_id?: string | null }

export const cleanScope = (s: Scope): Scope => ({
  user_id: s.user_id?.trim() || null, agent_id: s.agent_id?.trim() || null, app_id: s.app_id?.trim() || null, run_id: s.run_id?.trim() || null,
});

export function requireScope(s: Scope) {
  const c = cleanScope(s);
  if (!c.user_id && !c.agent_id && !c.app_id && !c.run_id)
    throw new HttpError(400, 'Provide at least one of user_id, agent_id, app_id or run_id so memory is stored inside a boundary.');
  return c;
}

export async function getRules(ownerId: string) {
  const { data } = await admin().from('project_settings').select('include_rules, exclude_rules, labels').eq('owner_id', ownerId).maybeSingle();
  return { include: data?.include_rules ?? [], exclude: data?.exclude_rules ?? [], labels: data?.labels ?? [] };
}

const eqScope = (q: any, s: Scope) => {
  for (const k of ['user_id', 'agent_id', 'app_id', 'run_id'] as const) q = s[k] ? q.eq(k, s[k]) : q.is(k, null);
  return q;
};

export async function addMemory(ownerId: string, input: { text: string; scope: Scope; metadata?: Record<string, unknown>; infer?: boolean; keyId?: string | null; source?: string; actor?: string }) {
  const scope = requireScope(input.scope);
  await enforceLimit(ownerId, 'add');
  const db = admin();
  const rules = await getRules(ownerId);
  const { items, engine } = input.infer === false
    ? { items: [{ content: input.text.trim(), labels: [] as string[] }], engine: 'verbatim' as const }
    : await extractMemories(input.text, rules);

  const results: { id: string; content: string; labels: string[]; event: 'ADD' | 'SUPERSEDE' | 'NONE' }[] = [];
  const { data: existing } = await eqScope(db.from('memories').select('id, content').eq('owner_id', ownerId).eq('status', 'active'), scope)
    .order('created_at', { ascending: false }).limit(300);
  const pool: { id: string; content: string }[] = existing ?? [];

  for (const item of items) {
    const d = decide(item.content, pool);
    if (d.kind === 'duplicate') { results.push({ id: d.existingId, content: item.content, labels: item.labels, event: 'NONE' }); continue; }
    const { data: row, error } = await db.from('memories').insert({
      owner_id: ownerId, ...scope, content: item.content, labels: item.labels, metadata: input.metadata ?? {}, source: input.source ?? engine,
    }).select('id').single();
    if (error) throw new HttpError(500, error.message);
    await db.from('memory_history').insert({ owner_id: ownerId, memory_id: row.id, event: 'ADD', new_content: item.content, actor: input.actor ?? 'api' });
    pool.unshift({ id: row.id, content: item.content });
    let event: 'ADD' | 'SUPERSEDE' = 'ADD';
    if (d.kind === 'supersede') {
      const old = pool.find((p) => p.id === d.existingId)!;
      await db.from('memories').update({ status: 'superseded', superseded_by: row.id, updated_at: new Date().toISOString() }).eq('id', d.existingId).eq('owner_id', ownerId);
      await db.from('memory_history').insert({ owner_id: ownerId, memory_id: d.existingId, event: 'SUPERSEDE', old_content: old.content, new_content: item.content, actor: input.actor ?? 'api' });
      pool.splice(pool.findIndex((p) => p.id === d.existingId), 1);
      event = 'SUPERSEDE';
    }
    results.push({ id: row.id, content: item.content, labels: item.labels, event });
  }
  await recordUsage(ownerId, 'add', input.keyId);
  return { results, engine };
}

export async function searchMemories(ownerId: string, input: { query: string; scope: Scope; limit?: number; threshold?: number; keyId?: string | null }) {
  const scope = requireScope(input.scope);
  await enforceLimit(ownerId, 'search');
  const { data, error } = await admin().rpc('search_memories', {
    p_owner: ownerId, p_query: input.query, p_user: scope.user_id, p_agent: scope.agent_id, p_app: scope.app_id, p_run: scope.run_id,
    p_limit: Math.min(input.limit ?? 10, 50), p_threshold: 0,
  });
  if (error) throw new HttpError(500, error.message);
  await recordUsage(ownerId, 'search', input.keyId);
  const min = input.threshold ?? 0.05;
  return (data ?? []).filter((r: { score: number }) => r.score >= min);
}

export async function updateMemory(ownerId: string, id: string, content: string, actor = 'api') {
  const db = admin();
  const { data: old } = await db.from('memories').select('content').eq('id', id).eq('owner_id', ownerId).maybeSingle();
  if (!old) throw new HttpError(404, 'Memory not found.');
  const { error } = await db.from('memories').update({ content, updated_at: new Date().toISOString() }).eq('id', id).eq('owner_id', ownerId);
  if (error) throw new HttpError(500, error.message);
  await db.from('memory_history').insert({ owner_id: ownerId, memory_id: id, event: 'UPDATE', old_content: old.content, new_content: content, actor });
}

export async function deleteMemory(ownerId: string, id: string, actor = 'api') {
  const db = admin();
  const { data: old } = await db.from('memories').select('content').eq('id', id).eq('owner_id', ownerId).maybeSingle();
  if (!old) throw new HttpError(404, 'Memory not found.');
  await db.from('memory_history').insert({ owner_id: ownerId, memory_id: id, event: 'DELETE', old_content: old.content, actor });
  await db.from('memories').delete().eq('id', id).eq('owner_id', ownerId);
}
