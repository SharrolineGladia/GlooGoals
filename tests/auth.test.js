import { MongoMemoryServer } from 'mongodb-memory-server-core';
import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from '@/server/password';
import { isValidSession, login, logoutEverywhere, MAX_ATTEMPTS, WINDOW_MS } from '@/server/services/auth';
import { isSameOrigin } from '@/server/origin';
import { createToken, readToken } from '@/server/session';

const PASSWORD = 'correct horse battery staple';
let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri('test');
  process.env.SESSION_SECRET = 'test-secret-that-is-long-enough-123456';
  process.env.OWNER_PASSWORD_HASH = await hashPassword(PASSWORD);
});

beforeEach(async () => {
  await mongoose.connection.db?.dropDatabase();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('password', () => {
  it('accepts only the right one', async () => {
    const hash = await hashPassword(PASSWORD);
    expect(await verifyPassword(PASSWORD, hash)).toBe(true);
    expect(await verifyPassword('wrong', hash)).toBe(false);
  });

  it('fails loudly if the stored hash is missing', async () => {
    await expect(verifyPassword(PASSWORD, undefined)).rejects.toThrow('OWNER_PASSWORD_HASH');
  });
});

describe('login and sessions', () => {
  it('gives a working session for the right password', async () => {
    const result = await login(PASSWORD, '1.1.1.1');
    expect(result.status).toBe('ok');
    expect(await isValidSession(result.token)).toBe(true);
  });

  it('rejects a wrong password and altered or missing tokens', async () => {
    expect(await login('nope', '1.1.1.1')).toEqual({ status: 'wrong' });
    const { token } = await login(PASSWORD, '1.1.1.1');
    expect(await isValidSession(`${token.slice(0, -4)}AAAA`)).toBe(false);
    expect(await isValidSession(undefined)).toBe(false);
  });

  it('rejects a token signed with another secret', async () => {
    const real = process.env.SESSION_SECRET;
    process.env.SESSION_SECRET = 'a-completely-different-secret-654321';
    const forged = await createToken(0);
    process.env.SESSION_SECRET = real;
    expect(await readToken(forged)).toBeNull();
  });

  it('ends all sessions on sign out everywhere', async () => {
    const { token } = await login(PASSWORD, '1.1.1.1');
    await logoutEverywhere();
    expect(await isValidSession(token)).toBe(false);
    expect(await isValidSession((await login(PASSWORD, '1.1.1.1')).token)).toBe(true);
  });
});

describe('rate limit', () => {
  it('blocks after too many tries, even with the right password', async () => {
    for (let i = 0; i < MAX_ATTEMPTS; i++) await login('nope', '2.2.2.2');
    expect(await login(PASSWORD, '2.2.2.2')).toEqual({ status: 'limited' });
    expect((await login(PASSWORD, '3.3.3.3')).status).toBe('ok'); // other addresses are unaffected
  });

  it('holds against parallel guesses', async () => {
    const results = await Promise.all(Array.from({ length: 20 }, () => login('nope', '4.4.4.4')));
    expect(results.filter((r) => r.status === 'wrong')).toHaveLength(MAX_ATTEMPTS);
  });

  it('allows tries again after the window', async () => {
    const start = new Date();
    for (let i = 0; i <= MAX_ATTEMPTS; i++) await login('nope', '5.5.5.5', start);
    const later = new Date(start.getTime() + WINDOW_MS + 1000);
    expect((await login(PASSWORD, '5.5.5.5', later)).status).toBe('ok');
  });
});

describe('origin check', () => {
  const request = (headers) => new Request('https://app.example/api', { headers });

  it('allows only our own origin', () => {
    expect(isSameOrigin(request({ host: 'app.example', origin: 'https://app.example' }))).toBe(true);
    expect(isSameOrigin(request({ host: 'app.example', origin: 'https://evil.example' }))).toBe(false);
    expect(isSameOrigin(request({ host: 'app.example' }))).toBe(false);
  });
});
