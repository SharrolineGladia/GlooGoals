import { connectDb } from '@/server/db';
import LoginAttempt from '@/server/models/LoginAttempt';
import Settings from '@/server/models/Settings';
import { verifyPassword } from '@/server/password';
import { createToken, readToken } from '@/server/session';

export const MAX_ATTEMPTS = 5;
export const WINDOW_MS = 15 * 60 * 1000;

async function getSessionVersion() {
  const settings = await Settings.findById('owner').lean();
  return settings?.sessionVersion ?? 0;
}

/** Counts this attempt and says how many there have been in the window. */
async function countAttempt(ip, now) {
  const inWindow = { $gt: ['$expiresAt', now] };
  const attempt = await LoginAttempt.findOneAndUpdate(
    { _id: ip },
    [
      {
        $set: {
          count: { $cond: [inWindow, { $add: ['$count', 1] }, 1] },
          expiresAt: { $cond: [inWindow, '$expiresAt', new Date(now.getTime() + WINDOW_MS)] },
        },
      },
    ],
    { upsert: true, returnDocument: 'after', updatePipeline: true },
  ).lean();
  return attempt.count;
}

export async function login(password, ip, now = new Date()) {
  await connectDb();

  // Counted before checking, so parallel guesses cannot slip past the limit.
  if ((await countAttempt(ip, now)) > MAX_ATTEMPTS) return { status: 'limited' };

  if (!(await verifyPassword(password, process.env.OWNER_PASSWORD_HASH))) {
    return { status: 'wrong' };
  }

  await LoginAttempt.deleteOne({ _id: ip });
  return { status: 'ok', token: await createToken(await getSessionVersion()) };
}

/** True only for a valid token issued since the last "sign out everywhere". */
export async function isValidSession(token) {
  const payload = await readToken(token);
  if (!payload) return false;
  await connectDb();
  return payload.v === (await getSessionVersion());
}

export async function logoutEverywhere() {
  await connectDb();
  await Settings.updateOne({ _id: 'owner' }, { $inc: { sessionVersion: 1 } }, { upsert: true });
}
