'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

type ManagedUser = {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'EDITOR' | 'USER';
  active: boolean;
  mustChangePassword: boolean;
  createdAt: string;
  updatedAt: string;
};

export function UserManagement({ users, currentUserId }: { users: ManagedUser[]; currentUserId: string }) {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const [rowPending, setRowPending] = useState<string | null>(null);

  async function readJson(response: Response) {
    try {
      return (await response.json()) as { message?: string; data?: ManagedUser | { user?: ManagedUser; temporaryPassword?: string } };
    } catch {
      return {};
    }
  }

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setPending(true);
    setMessage('');
    try {
      const response = await fetch('/api/site/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(values.get('name')).trim(),
          email: String(values.get('email')).trim(),
          role: String(values.get('role')),
          sendInviteEmail: values.get('sendInviteEmail') === 'on',
        }),
      });
      const result = await readJson(response);
      if (!response.ok) throw new Error(result.message ?? `Création impossible (${response.status}).`);
      const data = result.data as { user?: ManagedUser; temporaryPassword?: string } | undefined;
      form.reset();
      setMessage(
        data?.temporaryPassword
          ? `Utilisateur créé. Mot de passe temporaire : ${data.temporaryPassword}`
          : 'Utilisateur créé.',
      );
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Création impossible.');
    } finally {
      setPending(false);
    }
  }

  async function patchUser(user: ManagedUser, fields: Record<string, unknown>, successMessage: string) {
    if (rowPending) return;
    setRowPending(user.id);
    setMessage('');
    try {
      const response = await fetch(`/api/site/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      });
      const result = await readJson(response);
      if (!response.ok) throw new Error(result.message ?? `Modification impossible (${response.status}).`);
      const data = result.data as (ManagedUser & { temporaryPassword?: string }) | undefined;
      setMessage(data?.temporaryPassword ? `${successMessage} Mot de passe temporaire : ${data.temporaryPassword}` : successMessage);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Modification impossible.');
    } finally {
      setRowPending(null);
    }
  }

  async function deactivate(user: ManagedUser) {
    if (user.id === currentUserId) return;
    if (!window.confirm(`Désactiver définitivement l’accès de ${user.name} ?`)) return;
    if (rowPending) return;
    setRowPending(user.id);
    setMessage('');
    try {
      const response = await fetch(`/api/site/users/${user.id}`, { method: 'DELETE' });
      const result = await readJson(response);
      if (!response.ok) throw new Error(result.message ?? `Désactivation impossible (${response.status}).`);
      setMessage('Compte désactivé.');
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Désactivation impossible.');
    } finally {
      setRowPending(null);
    }
  }

  async function reactivate(user: ManagedUser) {
    await patchUser(user, { active: true }, 'Compte réactivé.');
  }

  return (
    <div className="space-y-6">
      {message && <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-950" role="status">{message}</p>}
      <form className="grid gap-3 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4" onSubmit={create}>
        <label className="text-sm font-semibold">Nom<input className="mt-1 min-h-12 w-full rounded border px-3 font-normal" name="name" maxLength={120} required /></label>
        <label className="text-sm font-semibold">E-mail<input className="mt-1 min-h-12 w-full rounded border px-3 font-normal" name="email" type="email" maxLength={254} required /></label>
        <label className="text-sm font-semibold">Rôle
          <select className="mt-1 min-h-12 w-full rounded border px-3 font-normal" name="role" defaultValue="EDITOR">
            <option value="EDITOR">Éditeur</option>
            <option value="ADMIN">Administrateur</option>
            <option value="USER">Utilisateur</option>
          </select>
        </label>
        <label className="flex items-center gap-2 self-end pb-3 text-sm font-semibold"><input type="checkbox" name="sendInviteEmail" defaultChecked /> Envoyer l’e-mail d’invitation</label>
        <button className="min-h-12 rounded-lg bg-nfc-green px-4 font-bold text-white disabled:opacity-60 lg:col-span-4" disabled={pending}>{pending ? 'Création…' : 'Créer le compte'}</button>
      </form>
      <section className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-gray-50 text-gray-600"><tr><th className="p-4">Utilisateur</th><th className="p-4">Rôle</th><th className="p-4">Statut</th><th className="p-4">Actions</th></tr></thead>
          <tbody className="divide-y">
            {users.map((user) => (
              <tr key={user.id} className={!user.active ? 'bg-gray-50 text-gray-500' : ''}>
                <td className="p-4"><strong>{user.name}</strong><div className="mt-1">{user.email}</div>{user.mustChangePassword && <div className="mt-1 text-xs text-amber-700">Mot de passe temporaire à changer</div>}</td>
                <td className="p-4">
                  <select
                    aria-label={`Rôle de ${user.name}`}
                    className="min-h-11 rounded border px-2"
                    disabled={!user.active || rowPending === user.id || user.id === currentUserId}
                    defaultValue={user.role}
                    onChange={(event) => patchUser(user, { role: event.target.value }, 'Rôle mis à jour.')}
                  >
                    <option value="ADMIN">Administrateur</option>
                    <option value="EDITOR">Éditeur</option>
                    <option value="USER">Utilisateur</option>
                  </select>
                </td>
                <td className="p-4">{user.active ? 'Actif' : 'Inactif'}</td>
                <td className="space-x-2 p-4">
                  {user.active && user.id !== currentUserId && <>
                    <button className="rounded border px-3 py-2 font-semibold" disabled={rowPending === user.id} onClick={() => patchUser(user, { resetTemporaryPassword: true }, 'Mot de passe réinitialisé.')}>Réinitialiser</button>
                    <button className="rounded border border-red-300 px-3 py-2 font-semibold text-red-800" disabled={rowPending === user.id} onClick={() => deactivate(user)}>Désactiver</button>
                  </>}
                  {!user.active && user.id !== currentUserId && <button className="rounded border border-nfc-green px-3 py-2 font-semibold text-nfc-green" disabled={rowPending === user.id} onClick={() => reactivate(user)}>Réactiver</button>}
                  {user.id === currentUserId && <span className="text-xs text-gray-500">Compte courant</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!users.length && <p className="p-5 text-gray-600">Aucun utilisateur enregistré.</p>}
      </section>
    </div>
  );
}
