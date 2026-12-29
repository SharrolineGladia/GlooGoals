import { cookies } from 'next/headers';
import { z } from 'zod';
import { isSameOrigin } from '@/server/origin';
import { login } from '@/server/services/auth';
import { SESSION_COOKIE, sessionCookieOptions } from '@/server/session';

const body = z.object({ password: z.string().min(1).max(200) });

const fail = (status, error) => Response.json({ error }, { status });

export async function POST(request) {
  if (!isSameOrigin(request)) return fail(403, 'Forbidden');

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(400, 'Enter your password.');

  // Vercel sets this header itself, so visitors cannot fake it there.
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';

  let result;
  try {
    result = await login(parsed.data.password, ip);
  } catch (error) {
    console.error('Login failed:', error.message);
    return fail(500, 'Login is unavailable. Check the server settings and database.');
  }

  if (result.status === 'limited') return fail(429, 'Too many tries. Wait 15 minutes and try again.');
  if (result.status === 'wrong') return fail(401, 'That password is not right.');

  (await cookies()).set(SESSION_COOKIE, result.token, sessionCookieOptions);
  return Response.json({ ok: true });
}
