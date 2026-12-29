import Placeholder from '@/components/layout/Placeholder';
import { requireOwnerPage } from '@/server/auth';

export const metadata = { title: 'Journal' };

export default async function JournalPage() {
  await requireOwnerPage();

  return <Placeholder title="Journal">Your entries will appear here.</Placeholder>;
}
