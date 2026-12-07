// Affiche une date AAAA-MM-JJ en français (ex. « 18 nov. 2026 ») ; en UTC pour éviter tout décalage de fuseau
export const formatDate = (isoDate: string): string =>
  new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });