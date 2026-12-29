// Session checks for pages and API routes.
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { isSameOrigin } from '@/server/origin';
import { isValidSession } from '@/server/services/auth';
import { SESSION_COOKIE } from '@/server/session';

export const isOwner = cache(async () => {
  const cookieStore = await cookies();
  return isValidSession(cookieStore.get(SESSION_COOKIE)?.value);
});

/** Call at the top of every private page. */
export async function requireOwnerPage() {
  if (!(await isOwner())) redirect('/login');
}

/** Wrap every private API route that changes something. */
export function ownerRoute(handler) {
  return async (request, context) => {
    if (!isSameOrigin(request)) return Response.json({ error: 'Forbidden' }, { status: 403 });
    if (!(await isOwner())) return Response.json({ error: 'Not logged in' }, { status: 401 });
    return handler(request, context);
  };
}
