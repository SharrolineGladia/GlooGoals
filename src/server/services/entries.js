import { PAGE_SIZE } from '@/lib/journal';
import { connectDb } from '@/server/db';
import { AppError } from '@/server/errors';
import Entry from '@/server/models/Entry';
import { findCategory, listCategories } from './categories';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function toEntry(doc, names) {
  return {
    id: String(doc._id),
    title: doc.title,
    date: doc.date,
    categoryId: String(doc.categoryId),
    category: names.get(String(doc.categoryId)) ?? 'Other',
    content: doc.content,
    tags: [...doc.tags],
    links: doc.links.map(({ label, url }) => ({ label, url })),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

const categoryNames = async () => new Map((await listCategories()).map((c) => [c.id, c.name]));

/** Newest first. Every filter given must match. */
export async function listEntries({ q, categoryId, tag, from, to, page = 1 } = {}) {
  await connectDb();
  const filter = {};
  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: pattern }, { content: pattern }];
  }
  if (categoryId) filter.categoryId = categoryId;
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

  const names = await categoryNames();
  return { entries: docs.map((doc) => toEntry(doc, names)), total, page: current, pages };
}

export async function getEntry(id) {
  await connectDb();
  const doc = await Entry.findById(id).lean();
  return doc ? toEntry(doc, await categoryNames()) : null;
}

export async function createEntry(fields) {
  await connectDb();
  const category = await findCategory(fields.categoryId);
  const entry = await Entry.create({ ...fields, kind: category.defaultKind });
  return { id: String(entry._id) };
}

export async function updateEntry(id, changes) {
  await connectDb();
  const entry = await Entry.findById(id);
  if (!entry) throw new AppError(404, 'That entry no longer exists.');

  if (changes.categoryId && changes.categoryId !== String(entry.categoryId)) {
    entry.kind = (await findCategory(changes.categoryId)).defaultKind;
  }
  entry.set(changes);
  await entry.save();
  return { id };
}

export async function deleteEntry(id) {
  await connectDb();
  const { deletedCount } = await Entry.deleteOne({ _id: id });
  if (!deletedCount) throw new AppError(404, 'That entry no longer exists.');
}
