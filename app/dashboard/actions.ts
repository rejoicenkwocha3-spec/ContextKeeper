'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { admin } from '@/lib/supabase/admin';
import { addMemory, deleteMemory, searchMemories, updateMemory } from '@/lib/memory/engine';
import { generateKey } from '@/lib/apikeys';
import { getPlan } from '@/lib/usage';
import { PLANS } from '@/lib/plans';

async function requireUser() {
  const { data: { user } } = await (await createClient()).auth.getUser();
  if (!user) redirect('/login');
  return user;
}

export type Result<T = unknown> = { ok: true; data: T } | { ok: false; error: string };
const fail = (e: unknown): Result<never> => ({ ok: false, error: e instanceof z.ZodError ? e.issues[0].message : (e as Error).message || 'Something went wrong' });
const scopeSchema = { user_id: z.string().max(200).optional(), agent_id: z.string().max(200).optional(), app_id: z.string().max(200).optional(), run_id: z.string().max(200).optional() };

export async function addMemoryAction(input: unknown): Promise<Result> {
  try {
    const user = await requireUser();
    const b = z.object({ text: z.string().min(1, 'Enter some text.').max(20000), infer: z.boolean().optional(), ...scopeSchema }).parse(input);
    const r = await addMemory(user.id, { text: b.text, scope: b, infer: b.infer, actor: 'dashboard', source: undefined });
    revalidatePath('/dashboard', 'layout');
    return { ok: true, data: r };
  } catch (e) { return fail(e); }
}

export async function searchAction(input: unknown): Promise<Result> {
  try {
    const user = await requireUser();
    const b = z.object({ query: z.string().min(1, 'Enter a query.').max(2000), limit: z.number().int().min(1).max(50).optional(), threshold: z.number().min(0).max(1).optional(), ...scopeSchema }).parse(input);
    const results = await searchMemories(user.id, { query: b.query, scope: b, limit: b.limit, threshold: b.threshold });
    revalidatePath('/dashboard', 'layout');
    return { ok: true, data: results };
  } catch (e) { return fail(e); }
}

export async function updateMemoryAction(id: string, content: string): Promise<Result> {
  try {
    const user = await requireUser();
    await updateMemory(user.id, z.string().uuid().parse(id), z.string().min(1, 'Memory cannot be empty.').max(2000).parse(content), 'dashboard');
    revalidatePath('/dashboard/memories');
    return { ok: true, data: null };
  } catch (e) { return fail(e); }
}

export async function deleteMemoryAction(id: string): Promise<Result> {
  try {
    const user = await requireUser();
    await deleteMemory(user.id, z.string().uuid().parse(id), 'dashboard');
    revalidatePath('/dashboard', 'layout');
    return { ok: true, data: null };
  } catch (e) { return fail(e); }
}

const lines = (s: string) => [...new Set(s.split('\n').map((x) => x.trim()).filter(Boolean))].slice(0, 30).map((x) => x.slice(0, 120));
export async function saveRulesAction(input: { include: string; exclude: string; labels: string }): Promise<Result> {
  try {
    const user = await requireUser();
    const { error } = await admin().from('project_settings').upsert({
      owner_id: user.id, include_rules: lines(input.include), exclude_rules: lines(input.exclude), labels: lines(input.labels).map((l) => l.toLowerCase()), updated_at: new Date().toISOString(),
    });
    if (error) throw error;
    revalidatePath('/dashboard/rules');
    return { ok: true, data: null };
  } catch (e) { return fail(e); }
}

export async function createKeyAction(name: string): Promise<Result<{ key: string }>> {
  try {
    const user = await requireUser();
    const n = z.string().trim().min(1, 'Give the key a name.').max(60).parse(name);
    const db = admin();
    const plan = PLANS[await getPlan(user.id)];
    const { count } = await db.from('api_keys').select('id', { count: 'exact', head: true }).eq('owner_id', user.id).is('revoked_at', null);
    if ((count ?? 0) >= plan.keys) throw new Error(`The ${plan.name} plan allows ${plan.keys} active API keys. Revoke one or upgrade.`);
    const k = generateKey();
    const { error } = await db.from('api_keys').insert({ owner_id: user.id, name: n, prefix: k.prefix, key_hash: k.hash });
    if (error) throw error;
    revalidatePath('/dashboard/keys');
    return { ok: true, data: { key: k.raw } };
  } catch (e) { return fail(e); }
}

export async function revokeKeyAction(id: string): Promise<Result> {
  try {
    const user = await requireUser();
    await admin().from('api_keys').update({ revoked_at: new Date().toISOString() }).eq('id', z.string().uuid().parse(id)).eq('owner_id', user.id);
    revalidatePath('/dashboard/keys');
    return { ok: true, data: null };
  } catch (e) { return fail(e); }
}

export async function saveProfileAction(input: { full_name: string; company: string }): Promise<Result> {
  try {
    const user = await requireUser();
    const { error } = await (await createClient()).from('profiles').update({ full_name: input.full_name.slice(0, 120), company: input.company.slice(0, 160) }).eq('id', user.id);
    if (error) throw error;
    revalidatePath('/dashboard', 'layout');
    return { ok: true, data: null };
  } catch (e) { return fail(e); }
}

export async function changePasswordAction(password: string): Promise<Result> {
  try {
    await requireUser();
    if (password.length < 8) throw new Error('Password must be at least 8 characters.');
    const { error } = await (await createClient()).auth.updateUser({ password });
    if (error) throw error;
    return { ok: true, data: null };
  } catch (e) { return fail(e); }
}

export async function deleteAccountAction(confirm: string): Promise<Result> {
  try {
    const user = await requireUser();
    if (confirm !== user.email) throw new Error('Type your email address exactly to confirm.');
    const { error } = await admin().auth.admin.deleteUser(user.id);
    if (error) throw error;
    await (await createClient()).auth.signOut().catch(() => {});
  } catch (e) { return fail(e); }
  redirect('/');
}
