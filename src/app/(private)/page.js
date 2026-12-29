import Placeholder from '@/components/layout/Placeholder';
import { requireOwnerPage } from '@/server/auth';

export const metadata = { title: 'Home' };

export default async function HomePage() {
  await requireOwnerPage();

  return <Placeholder title="Home">Your recent memories and goals will gather here.</Placeholder>;
}
