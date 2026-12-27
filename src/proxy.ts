import { NextRequest, NextResponse, type NextFetchEvent } from 'next/server';
import { clerkMiddleware } from '@clerk/nextjs/server';
import { getToken } from 'next-auth/jwt';

const clerk =
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
    ? clerkMiddleware()
    : null;

export default async function proxy(request: NextRequest, event: NextFetchEvent) {
  if (!request.nextUrl.pathname.startsWith('/dashboard'))
    return clerk ? clerk(request, event) : NextResponse.next();
  // Only check the encrypted local session. Backend authentication and refresh
  // happen when a protected API request returns 401.
  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET!,
    cookieName: 'farhan.admin.session-token',
    salt: 'farhan.admin.session-token'
  });
  if (!token?.backendToken || !token.refreshToken)
    return NextResponse.redirect(new URL('/auth/sign-in', request.url));
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-auth-return-path', request.nextUrl.pathname + request.nextUrl.search);
  return clerk
    ? clerk(request, event)
    : NextResponse.next({ request: { headers: requestHeaders } });
}
export const config = { matcher: ['/dashboard', '/dashboard/:path*', '/auth/:path*'] };
