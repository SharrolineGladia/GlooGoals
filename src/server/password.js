import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const KEY_LENGTH = 64;

// Format "scrypt:salt:hash". No "$", which .env files would try to expand.
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, KEY_LENGTH);
  return `scrypt:${salt.toString('hex')}:${key.toString('hex')}`;
}

export async function verifyPassword(password, stored) {
  const [scheme, salt, hash] = String(stored).split(':');
  const expected = Buffer.from(hash ?? '', 'hex');
  if (scheme !== 'scrypt' || !salt || expected.length !== KEY_LENGTH) {
    throw new Error('OWNER_PASSWORD_HASH is missing or malformed');
  }
  const actual = await derive(password, Buffer.from(salt, 'hex'), KEY_LENGTH);
  return timingSafeEqual(actual, expected);
}
