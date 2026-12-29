import { COLLECTIONS } from '@/lib/journal';
import { connectDb } from '@/server/db';
import Entry from '@/server/models/Entry';
import { listEntries } from './entries';

/** Each collection with its size and newest picture. */
export async function listCollections() {
  await connectDb();
  return Promise.all(
    COLLECTIONS.map(async (collection) => {
      const [count, latest] = await Promise.all([
        Entry.countDocuments({ kind: collection.kind }),
        listEntries({ kind: collection.kind }),
      ]);
      const media = latest.entries.flatMap((entry) => entry.media);
      return { ...collection, count, picture: media[0]?.driveFileId ?? null };
    }),
  );
}
