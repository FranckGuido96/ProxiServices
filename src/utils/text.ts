// Texte sans accents ni majuscules, pour comparer « Électricien » et « electricien »
export const normalizeText = (value: string): string =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();