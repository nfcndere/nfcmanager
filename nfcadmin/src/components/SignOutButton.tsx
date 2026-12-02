'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');

  async function signOut() {
    setPending(true);
    setMessage('');
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) throw new Error('Déconnexion impossible.');
      router.replace('/connexion');
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Déconnexion impossible.');
      setPending(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-end">
      <button className="rounded-lg border border-white/30 px-3 py-2 text-sm font-semibold hover:bg-white/10 disabled:opacity-60" onClick={signOut} disabled={pending}>
        {pending ? 'Déconnexion…' : 'Déconnexion'}
      </button>
      {message && <span className="mt-1 text-xs text-red-200" role="alert">{message}</span>}
    </span>
  );
}
