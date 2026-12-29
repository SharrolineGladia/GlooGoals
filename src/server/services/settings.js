import { connectDb } from '@/server/db';
import Settings from '@/server/models/Settings';

export async function getProfile() {
  await connectDb();
  const settings = await Settings.findById('owner').lean();
  return { displayName: settings?.displayName ?? '', intro: settings?.intro ?? '' };
}

export async function updateProfile(profile) {
  await connectDb();
  await Settings.updateOne({ _id: 'owner' }, { $set: profile }, { upsert: true });
}
