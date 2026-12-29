import EntryForm from '@/components/entries/EntryForm';
import { requireOwnerPage } from '@/server/auth';
import { listCategories } from '@/server/services/categories';

export const metadata = { title: 'New entry' };

export default async function NewEntryPage() {
  await requireOwnerPage();

  return <EntryForm categories={await listCategories()} />;
}
