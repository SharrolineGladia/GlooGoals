import Link from 'next/link';
import { requireOwnerPage } from '@/server/auth';

export const metadata = { title: 'More' };

export default async function MorePage() {
  await requireOwnerPage();

  return (
    <>
      <h1>More</h1>
      <ul>
        <li><Link href="/collections">Collections</Link></li>
        <li><Link href="/memories">Memories</Link></li>
        <li><Link href="/settings">Settings</Link></li>
      </ul>
    </>
  );
}
