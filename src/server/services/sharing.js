import { createHash, randomBytes } from 'node:crypto';
import { connectDb } from '@/server/db';
import { AppError } from '@/server/errors';
import Entry from '@/server/models/Entry';
import Media from '@/server/models/Media';
import { toMedia } from './entries';

const TOKEN = /^[A-Za-z0-9_-]{43}$/;
const hash = (token) => createHash('sha256').update(token).digest('hex');

// Sharing is not an edit, so updatedAt stays as it is.
async function setShare(id, update) {
  await connectDb();
  await Entry.init();
  const { matchedCount } = await Entry.updateOne({ _id: id }, update, { timestamps: false });
  if (!matchedCount) throw new AppError(404, 'That entry no longer exists.');
}

/** Makes a new link, ending any earlier one. The token is returned only here. */
export async function createShare(id) {
  const token = randomBytes(32).toString('base64url');
  await setShare(id, { share: { tokenHash: hash(token), createdAt: new Date() } });
  return { token };
}

export async function revokeShare(id) {
  await setShare(id, { $unset: { share: 1 } });
}

/** Only what a viewer may see: no id, category, tags or other entries. */
export async function getSharedEntry(token) {
  if (!TOKEN.test(token)) return null;
  await connectDb();
  const entry = await Entry.findOne({ 'share.tokenHash': hash(token) }).lean();
  if (!entry) return null;
  const media = await Media.find({ entryId: entry._id }).sort({ order: 1 }).lean();

  return {
    title: entry.title,
    date: entry.date,
    content: entry.content,
    links: entry.links.map(({ label, url }) => ({ label, url })),
    media: media.map(toMedia).map((item, index) => ({ ...item, id: String(index) })),
  };
}
