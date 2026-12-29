import { connectDb } from '@/server/db';
import Category from '@/server/models/Category';
import Entry from '@/server/models/Entry';
import Goal from '@/server/models/Goal';
import GoalCategory from '@/server/models/GoalCategory';
import Media from '@/server/models/Media';
import { getProfile } from './settings';

/** A readable copy of the text. Share links and login data are left out. */
export async function exportData() {
  await connectDb();
  const [categories, entries, media, goalCategories, goals, profile] = await Promise.all([
    Category.find().lean(),
    Entry.find().select('-share').sort({ date: 1 }).lean(),
    Media.find().lean(),
    GoalCategory.find().lean(),
    Goal.find().lean(),
    getProfile(),
  ]);
  return { exportedAt: new Date().toISOString(), profile, categories, entries, media, goalCategories, goals };
}
