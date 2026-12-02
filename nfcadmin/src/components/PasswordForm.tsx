'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

export function PasswordForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const currentPassword = String(form.get('currentPassword') ?? '');
    const newPassword = String(form.get('newPassword') ?? '');
    const confirmation = String(form.get('confirmation') ?? '');
    if (newPassword !== confirmation) {
      setMessage('La confirmation ne correspond pas au nouveau mot de passe.');
      return;
    }
    setPending(true);
    setMessage('');
    try {
      const response = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      let result: { message?: string } = {};
      try { result = (await response.json()) as { message?: string }; } catch {}
      if (!response.ok) throw new Error(result.message ?? `Modification impossible (${response.status}).`);
      setMessage('Mot de passe modifié.');
      event.currentTarget.reset();
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Modification impossible.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="max-w-xl space-y-4 rounded-xl bg-white p-5 shadow-sm" onSubmit={submit}>
      <label className="block text-sm font-semibold">Mot de passe actuel
        <input className="mt-1 min-h-12 w-full rounded border px-3" name="currentPassword" type="password" autoComplete="current-password" required />
      </label>
      <label className="block text-sm font-semibold">Nouveau mot de passe
        <input className="mt-1 min-h-12 w-full rounded border px-3" name="newPassword" type="password" autoComplete="new-password" minLength={12} required />
      </label>
      <label className="block text-sm font-semibold">Confirmer le nouveau mot de passe
        <input className="mt-1 min-h-12 w-full rounded border px-3" name="confirmation" type="password" autoComplete="new-password" minLength={12} required />
      </label>
      {message && <p className="rounded bg-gray-100 p-3 text-sm" role="status">{message}</p>}
      <button className="min-h-12 rounded-lg bg-nfc-green px-4 font-bold text-white disabled:opacity-60" disabled={pending}>{pending ? 'Modification…' : 'Modifier le mot de passe'}</button>
    </form>
  );
}
