import Link from 'next/link';
import { requireOwnerPage } from '@/server/auth';

export const metadata = { title: 'Home' };

export default async function HomePage() {
  await requireOwnerPage();

  return (
    <>
      <h1>Welcome back</h1>
      <p>What would you like to remember today?</p>
      <p style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem' }}>
        <Link href="/journal/new">Write a journal entry</Link>
        <Link href="/goals/2027">See my 2027 goals</Link>
      </p>
    </>
  );
}
