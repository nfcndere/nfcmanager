import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { SITE_TOKEN_COOKIE, SITE_REFRESH_COOKIE } from '@/lib/auth';
import { getSiteApiUrl } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    let user = await getSession();
    if (!user) {
      const refreshToken = request.cookies.get(SITE_REFRESH_COOKIE)?.value;
      if (refreshToken) {
        const refreshed = await fetch(`${getSiteApiUrl()}/api/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
          cache: 'no-store',
          signal: AbortSignal.timeout(10_000),
        });
        if (refreshed.ok) {
          const result = (await refreshed.json()) as { token?: string; refreshToken?: string; user?: typeof user };
          if (result.token && result.user) {
            const response = NextResponse.json({ user: result.user });
            response.cookies.set(SITE_TOKEN_COOKIE, result.token, {
              httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 15 * 60,
            });
            if (result.refreshToken) response.cookies.set(SITE_REFRESH_COOKIE, result.refreshToken, {
              httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 7 * 24 * 60 * 60,
            });
            return response;
          }
        }
      }
    }
    if (!user) return NextResponse.json({ message: 'Session expirée.' }, { status: 401 });
    return NextResponse.json({ user });
  } catch (error) {
    console.error('Vérification de session impossible:', error);
    return NextResponse.json({ message: 'API nfcwebsite indisponible.' }, { status: 502 });
  }
}
