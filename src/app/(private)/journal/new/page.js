import EntryForm from '@/components/entries/EntryForm';
import { requireOwnerPage } from '@/server/auth';
import { listCategories } from '@/server/services/categories';

export const metadata = { title: 'New entry' };

export default async function NewEntryPage({ searchParams }) {
  await requireOwnerPage();
  const { kind } = await searchParams;
  const categories = await listCategories();

  return (
    <EntryForm categories={categories} defaultCategoryId={categories.find((c) => c.defaultKind === kind)?.id} />
  );
}
