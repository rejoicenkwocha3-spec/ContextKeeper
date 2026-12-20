import type { Metadata } from 'next';
import { getDashboard } from '@/lib/dashboard';
import { PageTitle } from '@/components/dash';
import { RulesForm } from '@/components/RulesForm';
export const metadata: Metadata = { title: 'Memory rules' };

export default async function Rules() {
  const { sb } = await getDashboard();
  const { data } = await sb.from('project_settings').select('include_rules, exclude_rules, labels').maybeSingle();
  return (<><PageTitle title="Memory rules" sub="You decide what becomes memory. Rules are applied before anything is stored." /><RulesForm include={data?.include_rules ?? []} exclude={data?.exclude_rules ?? []} labels={data?.labels ?? []} /></>);
}
