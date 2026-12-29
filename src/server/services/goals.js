import { STARTER_CATEGORIES, progressOf } from '@/lib/goals';
import { connectDb } from '@/server/db';
import { AppError } from '@/server/errors';
import Goal from '@/server/models/Goal';
import GoalCategory from '@/server/models/GoalCategory';

const DUPLICATE_KEY = 11000;

function toGoal(doc) {
  return {
    id: String(doc._id),
    categoryId: String(doc.categoryId),
    title: doc.title,
    description: doc.description,
    notes: doc.notes,
    targetDate: doc.targetDate,
    status: doc.status,
  };
}

async function findCategory(id) {
  const category = await GoalCategory.findById(id).lean();
  if (!category) throw new AppError(404, 'That category no longer exists.');
  return category;
}

async function findGoal(id) {
  const goal = await Goal.findById(id);
  if (!goal) throw new AppError(404, 'That goal no longer exists.');
  return goal;
}

async function nextOrder(Model, filter) {
  const last = await Model.findOne(filter).sort({ order: -1 }).select('order').lean();
  return last ? last.order + 1 : 0;
}

/** Saves a new order. The list must name exactly the items that exist. */
async function reorder(Model, filter, ids) {
  const existing = await Model.find(filter).select('_id').lean();
  const known = new Set(existing.map((doc) => String(doc._id)));
  const complete = ids.length === known.size && new Set(ids).size === ids.length && ids.every((id) => known.has(id));
  if (!complete) throw new AppError(409, 'The list changed on another device. Reload and try again.');
  if (!ids.length) return;

  await Model.bulkWrite(ids.map((id, order) => ({ updateOne: { filter: { _id: id }, update: { order } } })));
}

export async function getGoalsPage(year) {
  await connectDb();
  const [categories, goals] = await Promise.all([
    GoalCategory.find({ year }).sort({ order: 1, _id: 1 }).lean(),
    Goal.find({ year }).sort({ order: 1, _id: 1 }).lean(),
  ]);
  const all = goals.map(toGoal);

  return {
    progress: progressOf(all),
    categories: categories.map((category) => {
      const own = all.filter((goal) => goal.categoryId === String(category._id));
      return { id: String(category._id), name: category.name, goals: own, progress: progressOf(own) };
    }),
  };
}

export async function createCategory({ year, name }) {
  await connectDb();
  await GoalCategory.init(); // make sure the unique index exists first
  try {
    const category = await GoalCategory.create({ year, name, order: await nextOrder(GoalCategory, { year }) });
    return { id: String(category._id) };
  } catch (error) {
    if (error.code === DUPLICATE_KEY) throw new AppError(409, `You already have “${name}” for ${year}.`);
    throw error;
  }
}

/** Adds the suggested categories to a year that has none. */
export async function addStarterCategories(year) {
  await connectDb();
  if (await GoalCategory.exists({ year })) return;
  for (const name of STARTER_CATEGORIES) await createCategory({ year, name });
}

export async function renameCategory(id, name) {
  await connectDb();
  const category = await findCategory(id);
  try {
    await GoalCategory.updateOne({ _id: id }, { name });
  } catch (error) {
    if (error.code === DUPLICATE_KEY) throw new AppError(409, `You already have “${name}” for ${category.year}.`);
    throw error;
  }
}

/** A category with goals needs a decision: move them, or delete them too. */
export async function deleteCategory(id, { moveTo, deleteGoals } = {}) {
  const db = await connectDb();
  const category = await findCategory(id);

  await db.connection.transaction(async (session) => {
    const goals = await Goal.find({ categoryId: id }).sort({ order: 1 }).session(session).lean();

    if (goals.length && moveTo) {
      const target = await GoalCategory.findById(moveTo).session(session).lean();
      if (!target || String(target._id) === id || target.year !== category.year) {
        throw new AppError(400, 'Choose another category from the same year.');
      }
      const last = await Goal.findOne({ categoryId: moveTo }).sort({ order: -1 }).session(session).lean();
      const start = last ? last.order + 1 : 0;
      await Goal.bulkWrite(
        goals.map((goal, i) => ({
          updateOne: { filter: { _id: goal._id }, update: { categoryId: target._id, order: start + i } },
        })),
        { session },
      );
    } else if (goals.length) {
      if (!deleteGoals) throw new AppError(409, 'This category still has goals.');
      await Goal.deleteMany({ categoryId: id }, { session });
    }

    await GoalCategory.deleteOne({ _id: id }, { session });
  });
}

export async function reorderCategories({ year, ids }) {
  await connectDb();
  await reorder(GoalCategory, { year }, ids);
}

export async function createGoal(fields) {
  await connectDb();
  const category = await findCategory(fields.categoryId);
  const goal = await Goal.create({
    ...fields,
    year: category.year,
    completedAt: fields.status === 'completed' ? new Date() : null,
    order: await nextOrder(Goal, { categoryId: category._id }),
  });
  return { id: String(goal._id) };
}

export async function updateGoal(id, changes) {
  await connectDb();
  const goal = await findGoal(id);
  const { categoryId, status, ...fields } = changes;

  if (categoryId && categoryId !== String(goal.categoryId)) {
    const target = await findCategory(categoryId);
    if (target.year !== goal.year) throw new AppError(400, 'Choose a category from the same year.');
    goal.categoryId = target._id;
    goal.order = await nextOrder(Goal, { categoryId: target._id });
  }
  if (status && status !== goal.status) {
    goal.status = status;
    goal.completedAt = status === 'completed' ? new Date() : null;
  }

  goal.set(fields);
  await goal.save();
}

export async function deleteGoal(id) {
  await connectDb();
  await (await findGoal(id)).deleteOne();
}

export async function reorderGoals({ categoryId, ids }) {
  await connectDb();
  await reorder(Goal, { categoryId }, ids);
}
