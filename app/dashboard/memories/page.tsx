import type { Metadata } from 'next';
import Link from 'next/link';
import { getDashboard } from '@/lib/dashboard';
import { Empty, PageTitle } from '@/components/dash';
import { MemoryList, type Hist, type Mem } from '@/components/MemoryList';
import { AddMemoryForm } from '@/components/AddMemoryForm';

export const metadata: Metadata = { title: 'Memories' };

export default async function Memories({ searchParams }: { searchParams: Promise<{ q?: string; user_id?: string; status?: string }> }) {
  const sp = await searchParams;
  const { sb } = await getDashboard();
  const status = sp.status === 'superseded' ? 'superseded' : sp.status === 'all' ? 'all' : 'active';
  let q = sb.from('memories').select('id, content, labels, user_id, agent_id, app_id, run_id, status, created_at').order('created_at', { ascending: false }).limit(100);
  if (status !== 'all') q = q.eq('status', status);
  if (sp.user_id) q = q.eq('user_id', sp.user_id);
  if (sp.q) q = q.ilike('content', `%${sp.q.replace(/[%_]/g, '')}%`);
  const { data } = await q;
  const items = (data ?? []) as Mem[];
  const { data: history } = items.length ? await sb.from('memory_history').select('memory_id, event, old_content, new_content, created_at').in('memory_id', items.map((i) => i.id)).order('created_at') : { data: [] };

  return (
    <>
      <PageTitle title="Memories" sub="Everything your agents have stored. Edit a memory to correct it, or delete it permanently." />
      <details className="mb-6"><summary className="btn btn-dark inline-flex cursor-pointer list-none">Add a memory</summary><div className="mt-4"><AddMemoryForm /></div></details>
      <form className="mb-4 grid gap-3 sm:grid-cols-[1fr_200px_160px_auto]">
        <input name="q" defaultValue={sp.q} placeholder="Search text…" className="input" aria-label="Search text" />
        <input name="user_id" defaultValue={sp.user_id} placeholder="user_id" className="input" aria-label="Filter by user_id" />
        <select name="status" defaultValue={status} className="input" aria-label="Status"><option value="active">Active</option><option value="superseded">Superseded</option><option value="all">All</option></select>
        <button className="btn btn-light">Filter</button>
      </form>
      {items.length ? <MemoryList items={items} history={(history ?? []) as Hist[]} /> : <Empty>No memories match. Add one above, or use the <Link href="/dashboard/playground" className="underline">Playground</Link>.</Empty>}
      {items.length === 100 && <p className="mt-3 text-[13px] text-mute">Showing the latest 100. Use the filters to narrow down.</p>}
    </>
  );
}
