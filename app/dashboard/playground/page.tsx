import type { Metadata } from 'next';
import { PageTitle } from '@/components/dash';
import { Playground } from '@/components/Playground';
export const metadata: Metadata = { title: 'Playground' };
export default function Page() {
  return (<><PageTitle title="Playground" sub="Store a memory and test retrieval against real data. Playground calls count toward your monthly usage." /><Playground /></>);
}
