// Signing and checking the session token. No database access here, so that
// proxy.js can use it too.
import { SignJWT, jwtVerify } from 'jose';

export const SESSION_COOKIE = 'gg_session';
export const SESSION_SECONDS = 60 * 60 * 24 * 30;

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) {
    throw new Error('SESSION_SECRET must be at least 32 characters');
  }
  return new TextEncoder().encode(value);
}

export function createToken(version) {
  return new SignJWT({ v: version })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject('owner')
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(secret());
}

/** Returns the token contents, or null if it is missing, altered or expired. */
export async function readToken(token) {
  const key = secret(); // a configuration mistake should be loud, not a "logged out"
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'], subject: 'owner' });
    return payload;
  } catch {
    return null;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: SESSION_SECONDS,
};
