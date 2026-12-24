/* Écriture manuscrite : transforme une carte en vrais traits de stylo, avec les
 * irrégularités d'une main. Les traits produits sont identiques à ceux que
 * dessine l'utilisateur : ils se gomment et s'annulent de la même façon. */
import { VALEURS } from './cartes.js';

const G = {   // boîte de 100 de haut, minuscules entre 50 et 100
  0: 'M30 4C4 4 2 96 30 98C58 98 58 4 26 5', 1: 'M6 24L24 4L22 98', 2: 'M8 26C10 2 58 -2 56 28C54 52 24 72 6 97C24 92 44 97 64 93',
  3: 'M10 12C24 -4 56 2 52 26C50 42 36 47 26 48C46 46 62 58 56 78C50 102 16 104 4 84', 4: 'M40 2C30 26 18 44 4 64C24 66 44 64 66 61|M48 38L43 101',
  5: 'M56 6L18 8L12 44C30 32 60 40 58 68C56 98 20 106 4 86', 6: 'M48 4C20 18 4 48 8 74C12 104 54 104 56 74C58 48 20 46 9 72',
  7: 'M8 12L62 8C52 35 36 62 28 100', 8: 'M50 18C40 -4 8 2 12 24C16 46 56 50 56 76C56 104 8 104 8 78C8 54 46 46 50 20', 9: 'M52 26C46 -2 6 0 8 30C10 56 48 54 52 26C54 50 48 78 36 100',
  A: 'M4 100L30 4L58 100|M13 65L51 62', J: 'M48 4C50 40 50 70 44 86C36 104 10 102 6 78|M28 6L66 3', Q: 'M36 4C6 4 2 96 36 98C72 98 70 4 32 5|M42 72L74 106', K: 'M10 2L11 100|M56 6L13 56|M25 45L60 100',
  V: 'M4 4L28 98L56 2', D: 'M12 5L11 97|M3 6C72 -6 78 102 4 97', R: 'M12 4L11 100|M5 8C56 -8 64 48 13 52|M25 52L60 100',
  a: 'M42 58C30 44 6 54 8 78C10 104 38 100 42 60L42 90C43 100 48 100 53 95', c: 'M40 60C28 44 6 56 8 78C10 102 32 102 44 90', d: 'M42 60C28 46 6 56 8 78C10 104 40 100 43 66|M47 8L43 90C44 100 48 100 53 95',
  e: 'M8 76C26 77 42 70 38 58C32 44 8 52 8 78C10 104 34 102 46 89', 'è': 'M8 76C26 77 42 70 38 58C32 44 8 52 8 78C10 104 34 102 46 89|M16 28L28 39', f: 'M38 14C24 0 18 16 18 34L17 100|M4 53L34 50',
  i: 'M10 52L11 90C12 100 18 100 23 95|M10 33L12 36', l: 'M10 5L11 88C12 100 18 100 23 95', m: 'M8 52L10 100|M10 68C18 46 32 48 32 66L32 100|M33 68C40 46 56 48 56 68L57 90C58 100 62 100 67 95', o: 'M24 52C2 52 2 100 24 100C48 100 46 52 20 53',
  p: 'M8 52L10 130|M10 66C20 44 46 50 44 76C42 102 18 104 10 90', q: 'M42 60C28 44 6 56 8 78C10 102 36 102 42 70|M43 52L42 130L53 119', r: 'M8 52L10 100|M10 70C16 52 26 47 37 54', s: 'M34 58C24 46 8 52 10 64C12 76 36 76 36 88C34 104 12 102 5 92',
  t: 'M16 24L15 86C16 100 24 100 33 94|M3 51L31 48', u: 'M8 52C6 84 8 100 22 98C34 96 38 80 40 54|M40 52L41 90C42 100 46 100 51 95', v: 'M6 52L22 98L38 52' };
const S = [   // pique, cœur, carreau, trèfle
  'M50 3C40 28 7 44 7 65C8 87 38 88 48 65C57 88 93 86 92 62C90 42 60 28 49 5|M50 68C50 84 44 94 33 99L67 98C56 92 52 84 50 71',
  'M50 30C40 0 4 4 6 36C8 60 34 78 50 98C66 76 94 58 94 32C92 2 58 2 49 34',
  'M50 2L88 50L51 98L13 51L52 0',
  'M47 45C20 40 27 4 50 4C75 4 77 38 54 46C78 34 98 52 89 70C78 89 54 78 51 58C46 82 20 87 11 68C4 48 26 36 47 49|M50 62C50 82 45 93 34 99L68 98C56 92 52 82 51 64'];
const MOTS = { A: 'As', J: 'Valet', Q: 'Dame', K: 'Roi' }, SUITES = ['pique', 'coeur', 'carreau', 'trèfle'], FR = { J: 'V', Q: 'D', K: 'R' };

let mesure;
/** Points d'un tracé SVG, à intervalle irrégulier comme ceux d'un doigt. */
function points(d, pas) {
  mesure ||= document.createElementNS('http://www.w3.org/2000/svg', 'path'); mesure.setAttribute('d', d);
  const L = mesure.getTotalLength(), r = []; for (let s = 0; s < L; s += pas * (0.75 + Math.random() * 0.5)) { const p = mesure.getPointAtLength(s); r.push([p.x, p.y]); }
  const f = mesure.getPointAtLength(L); r.push([f.x, f.y]); return r;
}
/** Tremblement lent et lisse : trois ondes de phases tirées au hasard. */
function main(force) { const o = [0, 1, 2].map((i) => [Math.random() * 6.3, Math.random() * 6.3, 0.028 * (i + 1) * (0.8 + Math.random() * 0.4), force / (i + 1)]); return (x, y) => o.reduce(([a, b], [p, q, f, k]) => [a + k * Math.sin(y * f + p), b + k * Math.sin(x * f + q)], [x, y]); }

function assembler(signes, ecart) {   // signes : [tracé, échelle, décalage vertical]
  let x = 0; const traits = [];
  for (const [d, e, dy] of signes) {
    if (!d) { x += 34; continue; }
    const m = main(2.1), pts = d.split('|').map((t) => points(t, 5 / e)), X = pts.flat().map((p) => p[0]), x0 = Math.min(...X), incl = (Math.random() - 0.5) * 0.05, saut = (Math.random() - 0.5) * 4;
    for (const t of pts) traits.push(t.map(([a, b]) => { const [u, v] = m(a, b); return [(u - x0) * e + x - (v - 50) * incl, v * e + dy + saut]; }));
    x += (Math.max(...X) - x0) * e + ecart * (0.85 + Math.random() * 0.3);
  }
  return { traits, l: x - ecart };
}

/** Traits d'une carte, dans une page large de 390. `rang` / `total` : place parmi plusieurs cartes. */
export function ecrireCarte(c, { style = 'dessin', francais = true, rang = 0, total = 1, couleur = 'encre', haut = 150 } = {}) {
  const v = VALEURS[c % 13], e = Math.floor(c / 13); let b, h;
  if (style === 'mots') { const mot = `${MOTS[v] || v} de ${SUITES[e]}`; b = assembler([...mot].map((k) => [G[k], 1, 0]), 9); h = Math.min(0.56, 310 / b.l); }
  else { b = assembler([...(francais ? FR[v] || v : v)].map((k) => [G[k], 1, 0]).concat([[S[e], 0.86, 12]]), 20); h = total > 1 ? 0.92 : 1.45; }
  const bloc = style === 'mots' ? 96 : 138, colonnes = style !== 'mots' && total > 2 ? 2 : 1;
  const cx = colonnes === 2 ? (rang % 2 ? 288 : 102) : 195 + (Math.random() - 0.5) * 24, cy = haut + 90 + Math.floor(rang / colonnes) * bloc, a = (Math.random() - 0.55) * 0.11, C = Math.cos(a), Z = Math.sin(a);
  return b.traits.map((t) => ({ o: 'stylo', c: couleur, w: 3.6, p: t.flatMap(([x, y]) => { const u = (x - b.l / 2) * h, w = (y - 52) * h; return [Math.round((cx + u * C - w * Z) * 10) / 10, Math.round((cy + u * Z + w * C) * 10) / 10]; }) }));
}
