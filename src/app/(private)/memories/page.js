import Placeholder from '@/components/layout/Placeholder';
import { requireOwnerPage } from '@/server/auth';

export const metadata = { title: 'Memories' };

export default async function MemoriesPage() {
  await requireOwnerPage();

  return <Placeholder title="Memories">Your photos and videos will appear here.</Placeholder>;
}
