import { connectDb } from '@/server/db';
import Entry from '@/server/models/Entry';
import { listEntries } from './entries';
import { getGoalsPage } from './goals';
import { listMedia } from './media';
import { getProfile } from './settings';

export const GOALS_YEAR = 2027;

export async function getHomeSummary() {
  await connectDb();
  const [profile, recent, goals, media, entryCount] = await Promise.all([
    getProfile(),
    listEntries(),
    getGoalsPage(GOALS_YEAR),
    listMedia(),
    Entry.countDocuments(),
  ]);

  const all = goals.categories.flatMap((category) => category.goals);
  // what is being worked on first, then what has not been started
  const next = ['in_progress', 'not_started'].flatMap((status) => all.filter((goal) => goal.status === status));

  return {
    profile,
    entries: recent.entries.slice(0, 3),
    entryCount,
    progress: goals.progress,
    goals: next.slice(0, 4),
    photos: media.items.slice(0, 6),
    mediaCount: media.total,
  };
}
