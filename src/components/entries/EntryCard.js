import Link from 'next/link';
import { formatDay } from '@/lib/journal';
import styles from './Entries.module.css';

export default function EntryCard({ entry }) {
  const excerpt = entry.content.length > 220 ? `${entry.content.slice(0, 220).trimEnd()}…` : entry.content;

  return (
    <li className={styles.card}>
      <Link href={`/journal/${entry.id}`}>
        <p className={styles.meta}>
          {formatDay(entry.date, { weekday: 'short', year: undefined })} · {entry.category}
        </p>
        <h3>{entry.title}</h3>
        {excerpt && <p className={styles.excerpt}>{excerpt}</p>}
        {entry.tags.length > 0 && <p className={styles.meta}>{entry.tags.map((tag) => `#${tag}`).join('  ')}</p>}
      </Link>
    </li>
  );
}
