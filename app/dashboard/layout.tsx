import type { Metadata } from 'next';
import { DashNav } from '@/components/DashNav';
import { getDashboard } from '@/lib/dashboard';

export const metadata: Metadata = { title: { default: 'Dashboard', template: '%s | ContextKeeper' }, robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const d = await getDashboard();
  return (
    <div className="min-h-screen bg-paper lg:flex">
      <DashNav email={d.user.email ?? ''} plan={d.plan.name} />
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
        {d.setupMissing && <div role="alert" className="mb-6 border border-coral/40 bg-coral/10 px-4 py-3 text-[14px]">Your account is not fully set up yet: the database schema has not been applied. Run <code className="font-mono">supabase/schema.sql</code> in the Supabase SQL editor.</div>}
        <div className="mx-auto max-w-[1100px]">{children}</div>
      </main>
    </div>
  );
}
