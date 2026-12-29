import { cookies } from 'next/headers';
import { ownerRoute } from '@/server/auth';
import { logoutEverywhere } from '@/server/services/auth';
import { SESSION_COOKIE } from '@/server/session';

export const POST = ownerRoute(async () => {
  await logoutEverywhere();
  (await cookies()).delete(SESSION_COOKIE);
  return Response.json({ ok: true });
});
