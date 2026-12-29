import Categories from '@/components/settings/Categories';
import Profile from '@/components/settings/Profile';
import SignOut from '@/components/settings/SignOut';
import { requireOwnerPage } from '@/server/auth';
import { listCategories } from '@/server/services/categories';
import { getProfile } from '@/server/services/settings';

export const metadata = { title: 'Settings' };

export default async function SettingsPage() {
  await requireOwnerPage();

  return (
    <>
      <h1>Settings</h1>
      <Profile profile={await getProfile()} />
      <Categories categories={await listCategories()} />
      <section>
        <h2>Your data</h2>
        <p>Download your entries and goals as a file. Photos and videos stay in Google Drive.</p>
        <p>
          <a href="/api/export" download>
            Download text export
          </a>
        </p>
      </section>
      <SignOut />
    </>
  );
}
