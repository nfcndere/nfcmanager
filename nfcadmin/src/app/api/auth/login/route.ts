import { NextRequest, NextResponse } from 'next/server';
import { SITE_TOKEN_COOKIE, SITE_REFRESH_COOKIE, getSiteApiUrl, SiteUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: 'Requête de connexion invalide.' }, { status: 400 });
  }
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ message: 'Requête de connexion invalide.' }, { status: 400 });
  }
  const { email, password } = body as { email?: unknown; password?: unknown };
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return NextResponse.json({ message: 'E-mail et mot de passe requis.' }, { status: 400 });
  }
  if (email.length > 320 || password.length > 1024) {
    return NextResponse.json({ message: 'Identifiants trop longs.' }, { status: 400 });
  }

  try {
    const response = await fetch(`${getSiteApiUrl()}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), password }),
      cache: 'no-store',
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
    });
    const result = (await response.json()) as {
      message?: string;
      token?: string;
      refreshToken?: string;
      user?: SiteUser;
    };

    if (!response.ok) {
      return NextResponse.json({ message: result.message ?? 'Connexion refusée par le site.' }, { status: response.status });
    }
    if (!result.token || !result.user) {
      console.error('La route de connexion du site a renvoyé un format inattendu.');
      return NextResponse.json({ message: 'Réponse de connexion du site invalide.' }, { status: 502 });
    }
    if (result.user.role !== 'ADMIN' && result.user.role !== 'EDITOR') {
      return NextResponse.json({ message: 'Seuls les administrateurs et éditeurs peuvent utiliser l’administration.' }, { status: 403 });
    }

    const output = NextResponse.json({ user: result.user });
    output.cookies.set(SITE_TOKEN_COOKIE, result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60,
    });
    if (result.refreshToken) {
      output.cookies.set(SITE_REFRESH_COOKIE, result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60,
      });
    }
    return output;
  } catch (error) {
    console.error('Impossible de joindre l’API d’authentification nfcwebsite:', error);
    return NextResponse.json({ message: 'Le service de connexion du site est indisponible.' }, { status: 502 });
  }
}
