import { redirect } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { UserManagement } from '@/components/UserManagement';
import { getSession } from '@/lib/auth';
import { getSiteData } from '@/lib/site-api';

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

export default async function UsersPage() {
  const user = await getSession();
  if (!user) redirect('/connexion');
  if (user.role !== 'ADMIN') redirect('/dashboard');

  let users: ManagedUser[] = [];
  let loadError: string | null = null;
  try {
    users = (await getSiteData<ManagedUser[]>('users')).data;
  } catch (error) {
    loadError = error instanceof Error ? error.message : 'Impossible de charger les utilisateurs.';
  }

  return (
    <AppShell user={user}>
      <h1 className="mb-2 text-3xl font-bold">Utilisateurs</h1>
      <p className="mb-6 text-gray-600">Création de comptes, rôles, activation et réinitialisation des mots de passe temporaires.</p>
      {loadError && <p className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-900" role="alert">{loadError}</p>}
      {!loadError && <UserManagement users={users} currentUserId={user.id} />}
    </AppShell>
  );
}
