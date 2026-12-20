import type { Metadata } from 'next';
import Link from 'next/link';
import { getDashboard } from '@/lib/dashboard';
import { PageTitle } from '@/components/dash';
import { KeysManager } from '@/components/KeysManager';
export const metadata: Metadata = { title: 'API keys' };

export default async function Keys() {
  const { sb, plan } = await getDashboard();
  const { data } = await sb.from('api_keys').select('id, name, prefix, last_used_at, revoked_at, created_at').order('created_at', { ascending: false });
  return (<><PageTitle title="API keys" sub="Keys authenticate your server to the API. Create one per service so you can revoke them independently."><Link href="/docs#quickstart" className="btn btn-light">Quickstart</Link></PageTitle><KeysManager keys={data ?? []} max={plan.keys} /></>);
}
