import { redirect } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { PasswordForm } from '@/components/PasswordForm';
import { getSession } from '@/lib/auth';

export default async function AccountPage() {
  const user = await getSession();
  if (!user) redirect('/connexion');
  return (
    <AppShell user={user}>
      <h1 className="mb-2 text-3xl font-bold">Mon compte</h1>
      {user.mustChangePassword && <p className="mb-5 rounded-lg bg-amber-50 p-4 text-sm text-amber-950" role="alert">Vous devez changer votre mot de passe temporaire.</p>}
      <PasswordForm />
    </AppShell>
  );
}
