import EntryForm from '@/components/entries/EntryForm';
import { listCategories } from '@/server/services/categories';
import { loadEntry } from '../loadEntry';

export const metadata = { title: 'Edit entry' };

export default async function EditEntryPage({ params }) {
  const entry = await loadEntry(params);

  return <EntryForm entry={entry} categories={await listCategories()} />;
}
