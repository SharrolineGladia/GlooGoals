import Placeholder from '@/components/layout/Placeholder';
import { requireOwnerPage } from '@/server/auth';

export const metadata = { title: 'My Goals for 2027' };

export default async function GoalsPage() {
  await requireOwnerPage();

  return <Placeholder title="My Goals for 2027">Your goals will live here.</Placeholder>;
}
