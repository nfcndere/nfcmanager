export function formatDoualaDate(value: string | null | undefined): string {
  if (!value) return 'Non renseigné';
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return 'Date invalide';
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Douala',
  }).format(new Date(timestamp));
}
