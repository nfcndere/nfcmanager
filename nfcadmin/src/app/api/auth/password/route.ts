import { NextRequest, NextResponse } from 'next/server';
import { getAccessToken, getSiteApiUrl, SITE_TOKEN_COOKIE, SITE_REFRESH_COOKIE } from '@/lib/auth';

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: 'Requête invalide.' }, { status: 400 });
  }

  const token = getAccessToken();
  if (!token) return NextResponse.json({ message: 'Session expirée.' }, { status: 401 });

  try {
    const response = await fetch(`${getSiteApiUrl()}/api/auth/password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
      cache: 'no-store',
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
    });
    const result = (await response.json()) as {
      message?: string;
      token?: string;
      refreshToken?: string;
      user?: { id: string; name: string; email: string; role: 'ADMIN' | 'EDITOR'; mustChangePassword?: boolean };
    };
    if (!response.ok) return NextResponse.json({ message: result.message ?? 'Modification du mot de passe impossible.' }, { status: response.status });
    if (!result.token || !result.user) return NextResponse.json({ message: 'Réponse de modification invalide.' }, { status: 502 });

    const output = NextResponse.json({ user: result.user, message: result.message });
    output.cookies.set(SITE_TOKEN_COOKIE, result.token, {
      httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 15 * 60,
    });
    if (result.refreshToken) output.cookies.set(SITE_REFRESH_COOKIE, result.refreshToken, {
      httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 7 * 24 * 60 * 60,
    });
    return output;
  } catch (error) {
    console.error('Modification du mot de passe impossible:', error);
    return NextResponse.json({ message: 'Le service de compte est indisponible.' }, { status: 502 });
  }
}
