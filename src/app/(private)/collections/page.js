import Placeholder from '@/components/layout/Placeholder';
import { requireOwnerPage } from '@/server/auth';

export const metadata = { title: 'Collections' };

export default async function CollectionsPage() {
  await requireOwnerPage();

  return <Placeholder title="Collections">Reading, learning, projects and activities will be gathered here.</Placeholder>;
}
