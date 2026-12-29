import Link from 'next/link';

export const metadata = { title: 'More' };

export default function MorePage() {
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
