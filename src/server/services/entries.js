import { PAGE_SIZE } from '@/lib/journal';
import { connectDb } from '@/server/db';
import { AppError } from '@/server/errors';
import Entry from '@/server/models/Entry';
import Media from '@/server/models/Media';
import { findCategory, listCategories } from './categories';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const toMedia = (doc) => ({
  id: String(doc._id),
  driveFileId: doc.driveFileId,
  type: doc.type,
  caption: doc.caption,
  role: doc.role,
});

const toDetails = (details = {}) => ({
  author: details.author ?? '',
  startedOn: details.startedOn ?? '',
  finishedOn: details.finishedOn ?? '',
  rating: details.rating ?? 0,
  status: details.status ?? '',
  progressNote: details.progressNote ?? '',
  activityName: details.activityName ?? '',
});

/** Turns stored entries into plain objects, each with its media in order. */
async function present(docs) {
  const names = await categoryNames();
  const media = await Media.find({ entryId: { $in: docs.map((doc) => doc._id) } })
    .sort({ order: 1 })
    .lean();
  const byEntry = Map.groupBy(media, (item) => String(item.entryId));
  return docs.map((doc) => toEntry(doc, names, (byEntry.get(String(doc._id)) ?? []).map(toMedia)));
}

/** Replaces an entry's media. New rows go in first, so a failure loses nothing. */
async function saveMedia(entryId, items) {
  const old = await Media.find({ entryId }).select('_id').lean();
  if (items.length) await Media.insertMany(items.map((item, order) => ({ ...item, entryId, order })));
  await Media.deleteMany({ _id: { $in: old.map((item) => item._id) } });
}

function toEntry(doc, names, media) {
  return {
    id: String(doc._id),
    title: doc.title,
    date: doc.date,
    categoryId: String(doc.categoryId),
    category: names.get(String(doc.categoryId)) ?? 'Other',
    content: doc.content,
    tags: [...doc.tags],
    links: doc.links.map(({ label, url }) => ({ label, url })),
    kind: doc.kind,
    details: toDetails(doc.details),
    media,
    shared: Boolean(doc.share?.tokenHash),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

const categoryNames = async () => new Map((await listCategories()).map((c) => [c.id, c.name]));

/** Newest first. Every filter given must match. */
export async function listEntries({ q, categoryId, kind, tag, from, to, page = 1 } = {}) {
  await connectDb();
  const filter = {};
  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: pattern }, { content: pattern }];
  }
  if (categoryId) filter.categoryId = categoryId;
  if (kind) filter.kind = kind;
  if (tag) filter.tags = tag.toLowerCase();
  if (from || to) filter.date = { ...(from && { $gte: from }), ...(to && { $lte: to }) };

  const total = await Entry.countDocuments(filter);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), pages);
  const docs = await Entry.find(filter)
    .sort({ date: -1, createdAt: -1 })
    .skip((current - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE)
    .lean();

  return { entries: await present(docs), total, page: current, pages };
}

export async function getEntry(id) {
  await connectDb();
  const doc = await Entry.findById(id).lean();
  return doc ? (await present([doc]))[0] : null;
}

export async function createEntry({ media = [], ...fields }) {
  await connectDb();
  const category = await findCategory(fields.categoryId);
  const entry = await Entry.create({ ...fields, kind: category.defaultKind });
  await saveMedia(entry._id, media);
  return { id: String(entry._id) };
}

export async function updateEntry(id, { media, ...changes }) {
  await connectDb();
  const entry = await Entry.findById(id);
  if (!entry) throw new AppError(404, 'That entry no longer exists.');

  if (changes.categoryId && changes.categoryId !== String(entry.categoryId)) {
    entry.kind = (await findCategory(changes.categoryId)).defaultKind;
  }
  entry.set(changes);
  if (media) {
    await saveMedia(entry._id, media);
    entry.updatedAt = new Date(); // so an older draft is recognised as out of date
  }
  await entry.save();
  return { id };
}

export async function deleteEntry(id) {
  await connectDb();
  const { deletedCount } = await Entry.deleteOne({ _id: id });
  if (!deletedCount) throw new AppError(404, 'That entry no longer exists.');
  await Media.deleteMany({ entryId: id }); // the Drive files are not touched
}
