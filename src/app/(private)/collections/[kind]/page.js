import { Fragment } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import styles from '@/components/collections/Collections.module.css';
import EntryCard from '@/components/entries/EntryCard';
import entryStyles from '@/components/entries/Entries.module.css';
import { DriveImage } from '@/components/media/DriveMedia';
import { COLLECTIONS, DETAIL_STATUSES } from '@/lib/journal';
import { requireOwnerPage } from '@/server/auth';
import { listEntries } from '@/server/services/entries';

const find = (slug) => COLLECTIONS.find((collection) => collection.slug === slug);

export async function generateMetadata({ params }) {
  return { title: find((await params).kind)?.title };
}

const statusLabel = (value) => DETAIL_STATUSES.find((item) => item.value === value)?.label;

/** Books as a shelf of covers; projects as a gallery. */
function Gallery({ entries, book }) {
  return (
    <ul className={book ? styles.shelf : styles.gallery}>
      {entries.map((entry) => {
        const picture = entry.media.find((item) => item.role === 'cover') ?? entry.media[0];
        const { author, rating, status } = entry.details;
        return (
          <li key={entry.id}>
            <Link href={`/journal/${entry.id}`} className={styles.item}>
              {picture ? (
                <DriveImage id={picture.driveFileId} alt="" width={500} className={book ? styles.cover : styles.picture} />
              ) : (
                <span className={book ? styles.cover : styles.blank} aria-hidden="true" />
              )}
              <strong>{entry.title}</strong>
              {book && author && <span>{author}</span>}
              {book && rating > 0 && <span aria-label={`Rated ${rating} of 5`}>{'★'.repeat(rating)}</span>}
              {!book && statusLabel(status) && <span>{statusLabel(status)}</span>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default async function CollectionPage({ params, searchParams }) {
  await requireOwnerPage();
  const collection = find((await params).kind);
  if (!collection) notFound();
  const page = Number.parseInt((await searchParams).page, 10) || 1;
  const result = await listEntries({ kind: collection.kind, page });
  const { entries, pages } = result;

  return (
    <div className={entryStyles.page}>
      <p>
        <Link href="/collections">← Collections</Link>
      </p>
      <div className={entryStyles.top}>
        <h1>{collection.title}</h1>
        <Link href={`/journal/new?kind=${collection.kind}`} className={`button primary ${entryStyles.write}`}>
          {collection.add}
        </Link>
      </div>

      {entries.length === 0 && <p className={entryStyles.empty}>Nothing here yet.</p>}

      {collection.kind === 'book' || collection.kind === 'project' ? (
        <Gallery entries={entries} book={collection.kind === 'book'} />
      ) : (
        <ul className={entryStyles.list}>
          {entries.map((entry) => {
            const { activityName, status, progressNote } = entry.details;
            const note = [activityName, statusLabel(status), progressNote].filter(Boolean).join(' · ');
            return (
              <Fragment key={entry.id}>
                {note && <li className={styles.note}>{note}</li>}
                <EntryCard entry={entry} />
              </Fragment>
            );
          })}
        </ul>
      )}

      {pages > 1 && (
        <nav className={entryStyles.pager} aria-label="Pages">
          <span>{result.page > 1 && <Link href={`?page=${result.page - 1}`}>← Newer</Link>}</span>
          <span>
            Page {result.page} of {pages}
          </span>
          <span>{result.page < pages && <Link href={`?page=${result.page + 1}`}>Older →</Link>}</span>
        </nav>
      )}
    </div>
  );
}
