import type { Metadata } from 'next';
import { getDashboard } from '@/lib/dashboard';
import { PageTitle } from '@/components/dash';
import { SettingsForms } from '@/components/SettingsForms';
export const metadata: Metadata = { title: 'Settings' };

export default async function Settings() {
  const { user, profile } = await getDashboard();
  return (<><PageTitle title="Settings" sub="Manage your profile, password and account." /><SettingsForms email={user.email ?? ''} name={profile?.full_name ?? ''} company={profile?.company ?? ''} /></>);
}
