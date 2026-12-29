import Link from 'next/link';
import { formatDay } from '@/lib/journal';
import styles from './Entries.module.css';

/** The reading view. Sharing will reuse it, with `linkTags` off. */
export default function EntryView({ entry, linkTags = true }) {
  return (
    <article>
      <p className={styles.meta}>
        {formatDay(entry.date, { weekday: 'long' })} · {entry.category}
      </p>
      <h1 className={styles.viewTitle}>{entry.title}</h1>
      <div className={styles.content}>{entry.content}</div>

      {entry.links.length > 0 && (
        <ul>
          {entry.links.map((link, i) => (
            <li key={i}>
              <a href={link.url} target="_blank" rel="noopener noreferrer">
                {link.label || link.url}
              </a>
            </li>
          ))}
        </ul>
      )}

      {entry.tags.length > 0 && (
        <p className={styles.tags}>
          {entry.tags.map((tag) =>
            linkTags ? (
              <Link key={tag} href={`/journal?tag=${encodeURIComponent(tag)}`}>
                #{tag}
              </Link>
            ) : (
              <span key={tag}>#{tag}</span>
            ),
          )}
        </p>
      )}
    </article>
  );
}
