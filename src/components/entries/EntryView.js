import Link from 'next/link';
import MediaGrid from '@/components/media/MediaGrid';
import { DETAIL_STATUSES, formatDay } from '@/lib/journal';
import styles from './Entries.module.css';

/** The extra facts for books, learning, projects and activities. */
function facts({ kind, details }) {
  const status = DETAIL_STATUSES.find((item) => item.value === details.status)?.label;
  const day = (value) => value && formatDay(value);
  const lines = {
    book: [
      details.author && `by ${details.author}`,
      details.startedOn && `Started ${day(details.startedOn)}`,
      details.finishedOn && `Finished ${day(details.finishedOn)}`,
      details.rating > 0 && `${'★'.repeat(details.rating)}${'☆'.repeat(5 - details.rating)}`,
    ],
    learning: [status, details.progressNote],
    project: [status],
    activity: [details.activityName],
  };
  return (lines[kind] ?? []).filter(Boolean);
}

/** The reading view. A shared page shows no category, tags or extra facts. */
export default function EntryView({ entry, shared = false }) {
  const extra = shared ? [] : facts(entry);
  return (
    <article>
      <p className={styles.meta}>
        {formatDay(entry.date, { weekday: 'long' })}
        {!shared && ` · ${entry.category}`}
      </p>
      <h1 className={styles.viewTitle}>{entry.title}</h1>
      {extra.length > 0 && <p className={styles.meta}>{extra.join(' · ')}</p>}
      {entry.media.length > 0 && <MediaGrid items={entry.media} />}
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

      {!shared && entry.tags.length > 0 && (
        <p className={styles.tags}>
          {entry.tags.map((tag) => (
            <Link key={tag} href={`/journal?tag=${encodeURIComponent(tag)}`}>
              #{tag}
            </Link>
          ))}
        </p>
      )}
    </article>
  );
}
