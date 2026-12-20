/**
 * Utilitaires liés aux rangs Valorant (couleurs, traductions FR, badges SVG).
 */

const RANK_GROUPS = [
  { match: 'radiant', label: 'Radiant', color: '#FFFFAA', bg: '#3B3618' },
  { match: 'immortal', label: 'Immortel', color: '#FF4655', bg: '#3D1520' },
  { match: 'ascendant', label: 'Ascendant', color: '#18C97E', bg: '#0E3426' },
  { match: 'diamond', label: 'Diamant', color: '#B489FF', bg: '#2B1F47' },
  { match: 'platinum', label: 'Platine', color: '#38BDF8', bg: '#113042' },
  { match: 'gold', label: 'Or', color: '#FACC15', bg: '#3B300E' },
  { match: 'silver', label: 'Argent', color: '#CBD5E1', bg: '#28303B' },
  { match: 'bronze', label: 'Bronze', color: '#D97706', bg: '#3A230D' },
  { match: 'iron', label: 'Fer', color: '#94A3B8', bg: '#242B33' },
];

/**
 * Retourne les métadonnées visuelles pour un nom de rang HenrikDev (ex: "Ascendant 2").
 */
export function getRankMeta(tierName = '') {
  const normalized = tierName.toLowerCase();
  const group = RANK_GROUPS.find((g) => normalized.includes(g.match));
  if (!group) {
    return { label: tierName || 'Non classé', color: '#64748B', bg: '#1E293B', tierNumber: '' };
  }
  const numMatch = tierName.match(/\b([1-3])\b/);
  const tierNumber = numMatch ? numMatch[1] : '';
  return {
    label: tierNumber ? `${group.label} ${tierNumber}` : group.label,
    color: group.color,
    bg: group.bg,
    tierNumber,
  };
}

/**
 * Calcule le pourcentage de progression dans le palier (0..100).
 * Pour Immortel / Radiant, les RR peuvent dépasser 100 ; on plafonne la barre à 100%.
 */
export function getRrProgressPercent(rr = 0, tierName = '') {
  const lower = tierName.toLowerCase();
  if (lower.includes('immortal') || lower.includes('radiant')) {
    return Math.min(100, Math.max(0, Math.round((rr / 300) * 100)));
  }
  return Math.min(100, Math.max(0, rr));
}
