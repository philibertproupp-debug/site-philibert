/* Vocabulaire des cartes : numérotation du moteur (enseigne × 13 + valeur),
 * noms français, dessin des enseignes. Aucune dépendance au reste. */
export const VALEURS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const LETTRES_FR = { J: 'V', Q: 'D', K: 'R' };
const NOMS = ['As', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix', 'Valet', 'Dame', 'Roi'];
export const ENSEIGNES = [
  { nom: 'Pique', signe: '♠', rouge: false }, { nom: 'Cœur', signe: '♥', rouge: true },
  { nom: 'Carreau', signe: '♦', rouge: true }, { nom: 'Trèfle', signe: '♣', rouge: false }];

const TRACES = [
  'M50 4C44 22 8 38 8 62c0 14 10 22 21 22 7 0 13-3 17-9-1 9-4 15-11 21h30c-7-6-10-12-11-21 4 6 10 9 17 9 11 0 21-8 21-22C92 38 56 22 50 4Z',
  'M50 94C44 76 7 58 7 32 7 17 17 7 29 7c10 0 17 6 21 15C54 13 61 7 71 7c12 0 22 10 22 25 0 26-37 44-43 62Z',
  'M50 3C61 21 74 37 88 50 74 63 61 79 50 97 39 79 26 63 12 50 26 37 39 21 50 3Z',
  'M50 5a21 21 0 0 0-15 36 21 21 0 1 0 11 33c-1 9-4 15-11 21h30c-7-6-10-12-11-21a21 21 0 1 0 11-33A21 21 0 0 0 50 5Z'];

export const enseigne = (c) => ENSEIGNES[Math.floor(c / 13)];
export const nom = (c) => `${NOMS[c % 13]} de ${enseigne(c).nom}`;
/** Texte dit à l'oreille : minuscules, pour une diction naturelle. */
export const dit = (c) => nom(c).toLowerCase();
export function valeur(c, francais = true) { const v = VALEURS[c % 13]; return francais ? LETTRES_FR[v] || v : v; }
export const abrege = (c, francais) => valeur(c, francais) + enseigne(c).signe;

/** Pictogramme SVG d'une enseigne (contenu entièrement interne, sans donnée externe). */
export const picto = (e, classe = 'picto') =>
  `<svg class="${classe}" viewBox="0 0 100 100" aria-hidden="true"><path d="${TRACES[e]}"/></svg>`;
export const carteHTML = (c, francais) =>
  `<span class="index ${enseigne(c).rouge ? 'rouge' : ''}"><b>${valeur(c, francais)}</b>${picto(Math.floor(c / 13))}</span>`;
