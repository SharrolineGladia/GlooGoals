import { cookies } from 'next/headers';
import { ownerRoute } from '@/server/auth';
import { SESSION_COOKIE } from '@/server/session';

export const POST = ownerRoute(async () => {
  (await cookies()).delete(SESSION_COOKIE);
  return Response.json({ ok: true });
});
