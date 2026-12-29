import Placeholder from '@/components/layout/Placeholder';
import { requireOwnerPage } from '@/server/auth';

export const metadata = { title: 'New entry' };

export default async function NewEntryPage() {
  await requireOwnerPage();

  return <Placeholder title="New entry">The writing page is coming soon.</Placeholder>;
}
