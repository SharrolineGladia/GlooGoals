import { notFound } from 'next/navigation';
import EntryView from '@/components/entries/EntryView';
import { getSharedEntry } from '@/server/services/sharing';
import styles from './share.module.css';

export const metadata = { title: 'A shared memory', robots: { index: false, follow: false } };

export default async function SharedEntryPage({ params }) {
  const entry = await getSharedEntry((await params).token);
  if (!entry) notFound();

  return (
    <main className={styles.main}>
      <p className={styles.brand}>Shared from GlooGoals</p>
      <EntryView entry={entry} shared />
    </main>
  );
}
