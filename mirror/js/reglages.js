/* Réglages : valeurs par défaut, sauvegarde locale, abonnement aux changements. */
const CLE = 'cardmirror.reglages.v1';
const DEFAUT = {
  face: 'environment',      // caméra : 'environment' (arrière) ou 'user' (avant)
  objectif: '',             // identifiant d'un objectif précis, vide = choix d'iOS
  sensibilite: 'equilibre', // 'prudent' | 'equilibre' | 'rapide'
  finesse: 'haute',         // 'haute' (1280 px) | 'eco' (960 px)
  voix: false,              // carte dite à l'oreille
  lettres: 'fr',            // 'fr' V D R | 'en' J Q K
  ecriture: 'dessin',       // tour des notes : 'dessin' 7♥ | 'mots' 7 de cœur
  nombre: '1',              // tour des notes : cartes à lire avant d'éteindre la caméra
};
let etat = { ...DEFAUT };
try { etat = { ...DEFAUT, ...JSON.parse(localStorage.getItem(CLE) || '{}') }; } catch { /* stockage refusé : on garde les défauts */ }
const abonnes = new Set();

export const reglages = new Proxy(etat, {
  set(o, k, v) {
    o[k] = v;
    try { localStorage.setItem(CLE, JSON.stringify(o)); } catch { /* sans gravité */ }
    abonnes.forEach((f) => f(k, v));
    return true;
  },
});
export const surChangement = (f) => { abonnes.add(f); return () => abonnes.delete(f); };
