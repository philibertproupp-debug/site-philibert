/* Décision : d'une suite d'images à une carte annoncée.
 *
 * Une image seule ne suffit jamais. Chaque lecture apporte un indice (logarithme
 * de vraisemblance, plafonné) à sa carte ; les indices s'effacent avec le temps.
 * Une carte est validée quand :
 *   - elle a été lue sur assez d'images différentes,
 *   - son total d'indices dépasse le seuil,
 *   - aucune carte rivale ne pèse trop lourd face à elle.
 * Sinon elle finit « incertaine », jamais affirmée. Module pur : testable seul. */
export const SEUILS = {
  prudent:   { images: 3, total: 9.0, domination: 0.90 },
  equilibre: { images: 2, total: 6.0, domination: 0.84 },
  rapide:    { images: 2, total: 4.2, domination: 0.76 },
};
const DEMI_VIE = 450;      // ms : un indice perd la moitié de son poids
const ABSENCE = 700;       // ms hors champ avant de pouvoir relire la même carte
const INDICE_MAX = 5;      // une seule image ne peut pas emporter la décision
const PRIOR = 0.6;

export class Decision {
  constructor(options = {}) { this.options = { sensibilite: 'equilibre', plusieurs: false, ...options }; this.vider(); }
  vider() { this.pistes = new Map(); this.dernier = 0; }

  /** det : lectures d'une image, t : instant en ms. Renvoie les événements. */
  image(det, t) {
    const S = SEUILS[this.options.sensibilite] || SEUILS.equilibre, ev = [], vus = new Map();
    const fondu = Math.pow(0.5, Math.max(0, t - this.dernier) / DEMI_VIE); this.dernier = t;
    for (const p of this.pistes.values()) p.total *= fondu;

    for (const d of det) { const a = vus.get(d.carte); if (!a || a.p < d.p) vus.set(d.carte, { ...d, coins: (a?.coins || 0) + 1 }); else a.coins++; }
    for (const [c, d] of vus) {
      let p = this.pistes.get(c);
      if (!p) this.pistes.set(c, p = { carte: c, total: 0, images: 0, debut: t, vue: t, x: d.x, y: d.y, validee: false, max: 0, rival: d.rival });
      const cote = Math.min(Math.max(d.p, 1e-4), 1 - 1e-4), force = Math.log(cote / (1 - cote)) + 1.2;
      // deux coins opposés d'accord : indice renforcé
      p.total += Math.min(INDICE_MAX, Math.max(0, force)) * (d.coins > 1 ? 1.35 : 1);
      if (d.p > 0.6) p.images++;
      p.vue = t; p.x = d.x; p.y = d.y; p.taille = d.taille; p.p = d.p; if (p.total > p.max) { p.max = p.total; p.rival = d.rival; }
    }

    for (const p of this.pistes.values()) {
      const rivaux = [...this.pistes.values()].filter((q) => q !== p && this.rivales(p, q));
      const contre = rivaux.reduce((s, q) => s + q.total, 0);
      p.confiance = p.total / (p.total + contre + PRIOR);
      if (p.vue === t && !p.validee && p.images >= S.images && p.total >= S.total && p.confiance >= S.domination) {
        p.validee = true; ev.push({ type: 'validee', carte: p.carte, confiance: p.confiance, images: p.images, duree: t - p.debut });
        for (const q of rivaux) if (!q.validee) this.pistes.delete(q.carte);   // l'hésitation est levée
      }
    }
    for (const [c, p] of this.pistes) if (t - p.vue > ABSENCE) {
      this.pistes.delete(c);
      // vue avec insistance mais jamais tranchée : signalée comme incertaine
      const d = this.douteuse(p, S); if (d) ev.push(d);
    }
    return ev;
  }

  douteuse(p, S) {
    if (p.validee || p.images < 2 || p.max < S.total * 0.55 || [...this.pistes.values()].some((q) => q.validee && this.rivales(p, q))) return null;
    return { type: 'incertaine', carte: p.carte, rival: p.rival, confiance: Math.min(p.confiance || 0, 0.7) };
  }
  /** Fin de séance : ce qui restait en suspens devient « incertain ». */
  solde() {
    const S = SEUILS[this.options.sensibilite] || SEUILS.equilibre, l = [...this.pistes.values()].map((p) => this.douteuse(p, S)).filter(Boolean);
    this.vider(); return l;
  }

  /** Deux cartes se contredisent si elles prétendent au même endroit, ou si l'on n'en attend qu'une. */
  rivales(a, b) {
    if (Math.abs(a.vue - b.vue) > 1200) return false;
    if (!this.options.plusieurs) return !(a.validee && b.validee) && !(a.validee && a.vue < b.vue) && !(b.validee && b.vue < a.vue);
    return Math.hypot(a.x - b.x, a.y - b.y) < 0.06;
  }
  get meilleure() { let m = null; for (const p of this.pistes.values()) if (!m || p.total > m.total) m = p; return m; }
}
