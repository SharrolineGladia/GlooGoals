import Link from 'next/link';
import EntryActions from '@/components/entries/EntryActions';
import EntryView from '@/components/entries/EntryView';
import styles from '@/components/entries/Entries.module.css';
import { loadEntry } from './loadEntry';

export default async function EntryPage({ params }) {
  const entry = await loadEntry(params);

  return (
    <div className={styles.page}>
      <p>
        <Link href="/journal">← Journal</Link>
      </p>
      <EntryView entry={entry} />
      <EntryActions id={entry.id} title={entry.title} shared={entry.shared} />
    </div>
  );
}
