import mongoose from 'mongoose';
import { connectDb } from '@/server/db';
import Entry from '@/server/models/Entry';
import Media from '@/server/models/Media';

export const MEDIA_PAGE_SIZE = 30;

/**
 * Every photo and video, newest entry first. Book covers are left out. It reads
 * the same rows the entries use, so nothing is stored twice.
 */
export async function listMedia({ from, to, categoryId, page = 1 } = {}) {
  await connectDb();
  const match = {};
  if (from || to) match['entry.date'] = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
  if (categoryId) match['entry.categoryId'] = new mongoose.Types.ObjectId(categoryId);

  const current = Math.max(1, page);
  const [result] = await Media.aggregate([
    { $match: { role: 'attachment' } },
    { $lookup: { from: Entry.collection.name, localField: 'entryId', foreignField: '_id', as: 'entry' } },
    { $unwind: '$entry' },
    { $match: match },
    { $sort: { 'entry.date': -1, 'entry.createdAt': -1, order: 1 } },
    {
      $facet: {
        items: [{ $skip: (current - 1) * MEDIA_PAGE_SIZE }, { $limit: MEDIA_PAGE_SIZE }],
        count: [{ $count: 'total' }],
      },
    },
  ]);
  const total = result.count[0]?.total ?? 0;

  return {
    total,
    page: current,
    pages: Math.max(1, Math.ceil(total / MEDIA_PAGE_SIZE)),
    items: result.items.map((item) => ({
      id: String(item._id),
      driveFileId: item.driveFileId,
      type: item.type,
      caption: item.caption,
      entryId: String(item.entryId),
      entryTitle: item.entry.title,
      date: item.entry.date,
    })),
  };
}
