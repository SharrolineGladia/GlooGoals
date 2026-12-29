import Categories from '@/components/settings/Categories';
import SignOut from '@/components/settings/SignOut';
import { requireOwnerPage } from '@/server/auth';
import { listCategories } from '@/server/services/categories';

export const metadata = { title: 'Settings' };

export default async function SettingsPage() {
  await requireOwnerPage();

  return (
    <>
      <h1>Settings</h1>
      <Categories categories={await listCategories()} />
      <SignOut />
    </>
  );
}
