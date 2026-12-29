import Link from 'next/link';
import styles from '@/components/collections/Collections.module.css';
import { DriveImage } from '@/components/media/DriveMedia';
import { requireOwnerPage } from '@/server/auth';
import { listCollections } from '@/server/services/collections';

export const metadata = { title: 'Collections' };

export default async function CollectionsPage() {
  await requireOwnerPage();
  const collections = await listCollections();

  return (
    <>
      <h1>Collections</h1>
      <ul className={styles.tiles}>
        {collections.map((collection) => (
          <li key={collection.slug}>
            <Link href={`/collections/${collection.slug}`} className={styles.tile}>
              {collection.picture ? (
                <DriveImage id={collection.picture} alt="" width={600} className={styles.picture} />
              ) : (
                <span className={styles.blank} aria-hidden="true" />
              )}
              <h2>{collection.title}</h2>
              <p>
                {collection.count} {collection.count === 1 ? 'entry' : 'entries'}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
