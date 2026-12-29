import SignOut from '@/components/settings/SignOut';
import { requireOwnerPage } from '@/server/auth';

export const metadata = { title: 'Settings' };

export default async function SettingsPage() {
  await requireOwnerPage();

  return (
    <>
      <h1>Settings</h1>
      <SignOut />
    </>
  );
}
