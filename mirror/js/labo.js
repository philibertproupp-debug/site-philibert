/* Protocole de test : demande des cartes, mesure, conserve et résume.
 * Aucun chiffre n'est prérempli : tout vient d'essais réels sur l'appareil. */
const CLE = 'cardmirror.mesures.v1';
export const CONDITIONS = [
  ['plat', 'À plat, bien éclairée', 'Présente la carte de face, coin visible.'],
  ['inclinee', 'Inclinée', 'Incline la carte d’environ 45°, change de sens à chaque fois.'],
  ['partielle', 'Partiellement visible', 'Ne laisse voir qu’un seul coin.'],
  ['mouvement', 'En mouvement', 'Fais passer la carte devant l’objectif sans t’arrêter.'],
  ['sombre', 'Lumière faible', 'Garde seulement une lampe éloignée.'],
  ['reflets', 'Reflets', 'Place une source de lumière qui brille sur la carte.'],
  ['pres', 'Très près', 'Moins de 10 cm.'],
  ['loin', 'Loin', 'Entre 35 et 50 cm.'],
];
export const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || []; } catch { return []; } };
const ecrire = (l) => { try { localStorage.setItem(CLE, JSON.stringify(l.slice(-3000))); return true; } catch { return false; } };
export const noter = (e) => { const l = lire(); l.push(e); return ecrire(l); };
export const effacer = () => ecrire([]);

export function tirage(n) {
  const c = [...Array(52).keys()];
  for (let i = 51; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
  return c.slice(0, n);
}
export function resume(l) {
  const s = (x) => { const ok = x.filter((e) => e.lue === e.attendue), t = ok.map((e) => e.ms).filter(Number.isFinite);
    return { essais: x.length, justes: ok.length, taux: x.length ? ok.length / x.length : null, temps: t.length ? t.reduce((a, b) => a + b, 0) / t.length : null, fausses: x.reduce((a, e) => a + (e.fausses || 0), 0) }; };
  const f = l.filter((e) => e.cadence);
  return { ...s(l), cadence: f.length ? f.reduce((a, e) => a + e.cadence, 0) / f.length : null, par: CONDITIONS.map(([id, nom]) => ({ nom, ...s(l.filter((e) => e.condition === id)) })).filter((c) => c.essais) };
}
export function csv(l, abrege) {
  return 'date;condition;attendue;lue;juste;fausses;ms;images_par_s;confiance\n' + l.map((e) => [new Date(e.date).toISOString(), e.condition, abrege(e.attendue), e.lue == null ? '' : abrege(e.lue), e.lue === e.attendue ? 1 : 0, e.fausses || 0, Number.isFinite(e.ms) ? Math.round(e.ms) : '', e.cadence ? e.cadence.toFixed(1) : '', e.confiance ? e.confiance.toFixed(3) : ''].join(';')).join('\n');
}
