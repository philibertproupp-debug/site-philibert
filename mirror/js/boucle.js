/* Traitement vidéo : cadence les analyses. Une seule image en cours à la fois,
 * jamais de file d'attente ; le rythme baisse quand rien ne se présente. */
export class Boucle {
  constructor(video, moteur) { this.video = video; this.moteur = moteur; this.tourne = false; this.jeton = 0; this.mesures = []; }

  demarrer({ cote, surResultat, surErreur, vite = false }) {
    this.arreter(); const j = this.jeton; this.tourne = true; this.mesures = [];
    let occupe = false, prochain = 0, repos = 0;
    const image = async (t) => {
      if (j !== this.jeton) return;
      this.demander(image);
      if (occupe || t < prochain || document.hidden || this.video.readyState < 2) return;
      occupe = true; const debut = performance.now();
      try {
        const r = await this.moteur.analyser(this.video, cote());
        if (j !== this.jeton || !r) return;
        const fin = performance.now(), charge = fin - debut;
        repos = r.det.length ? 0 : repos + 1;
        // 24 analyses/s au plus quand une carte est là, 10/s au repos, et toujours un temps de respiration
        // mode vite (le tour, quelques secondes) : chaque image compte, on enchaîne sans pause
        const periode = vite ? 0 : repos > 12 ? 100 : 41;
        prochain = t + Math.max(periode, charge * (vite ? 1 : 1.25)) - 4;
        this.mesures.push({ t: fin, charge, moteur: r.msMoteur }); if (this.mesures.length > 60) this.mesures.shift();
        surResultat(r, debut);
      } catch (e) { if (j === this.jeton) { this.arreter(); surErreur(e); } }
      finally { occupe = false; }
    };
    this.demander(image);
  }
  demander(f) {
    if (this.video.requestVideoFrameCallback) this.video.requestVideoFrameCallback(f); else requestAnimationFrame(f);
  }
  arreter() { this.jeton++; this.tourne = false; }

  get fluidite() {
    const m = this.mesures; if (m.length < 3) return null;
    return { cadence: (m.length - 1) * 1000 / (m[m.length - 1].t - m[0].t), moteur: m.reduce((s, a) => s + a.moteur, 0) / m.length };
  }
}
