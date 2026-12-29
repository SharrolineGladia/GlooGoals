import { DEFAULT_CATEGORIES } from '@/lib/journal';
import { connectDb } from '@/server/db';
import { AppError } from '@/server/errors';
import Category from '@/server/models/Category';
import Entry from '@/server/models/Entry';

const DUPLICATE_KEY = 11000;

const toCategory = (doc) => ({
  id: String(doc._id),
  name: doc.name,
  defaultKind: doc.defaultKind,
  isFallback: doc.isFallback,
});

/** Creates the starting categories the first time the journal is opened. */
async function ensureCategories() {
  if (await Category.exists({})) return;
  await Category.init();
  try {
    await Category.insertMany(DEFAULT_CATEGORIES.map((category, order) => ({ ...category, order })), {
      ordered: false,
    });
  } catch (error) {
    if (error.code !== DUPLICATE_KEY) throw error; // another request got there first
  }
}

export async function listCategories() {
  await connectDb();
  await ensureCategories();
  const categories = await Category.find().sort({ isFallback: 1, order: 1, _id: 1 }).lean();
  return categories.map(toCategory);
}

export async function findCategory(id) {
  const category = await Category.findById(id).lean();
  if (!category) throw new AppError(404, 'That category no longer exists.');
  return category;
}

async function findEditable(id) {
  const category = await findCategory(id);
  if (category.isFallback) throw new AppError(400, `“${category.name}” cannot be changed or deleted.`);
  return category;
}

const duplicate = (error, name) =>
  error.code === DUPLICATE_KEY ? new AppError(409, `You already have “${name}”.`) : error;

export async function createCategory({ name, defaultKind = 'general' }) {
  await connectDb();
  await ensureCategories();
  await Category.init();
  const last = await Category.findOne().sort({ order: -1 }).lean();
  try {
    const category = await Category.create({ name, defaultKind, order: last.order + 1 });
    return { id: String(category._id) };
  } catch (error) {
    throw duplicate(error, name);
  }
}

export async function renameCategory(id, name) {
  await connectDb();
  await findEditable(id);
  try {
    await Category.updateOne({ _id: id }, { name });
  } catch (error) {
    throw duplicate(error, name);
  }
}

/** Entries are never lost: they move to "Other". */
export async function deleteCategory(id) {
  await connectDb();
  await findEditable(id);
  const fallback = await Category.findOne({ isFallback: true }).lean();
  await Entry.updateMany({ categoryId: id }, { categoryId: fallback._id });
  await Category.deleteOne({ _id: id });
}
