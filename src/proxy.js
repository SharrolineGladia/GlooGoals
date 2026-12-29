import { NextResponse } from 'next/server';
import { SESSION_COOKIE, readToken } from '@/server/session';

// A first, quick filter. Pages and API routes check again against the database,
// which also catches sessions ended by "sign out everywhere".
const PUBLIC = [
  /^\/login$/,
  /^\/api\/auth\/login$/,
  /^\/share\//,
  /^\/(manifest\.webmanifest|icon\.svg|apple-icon)$/, // needed to add to a home screen
];

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  if (PUBLIC.some((pattern) => pattern.test(pathname))) return NextResponse.next();

  if (await readToken(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Not logged in' }, { status: 401 });
  }
  return NextResponse.redirect(new URL('/login', request.url));
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
