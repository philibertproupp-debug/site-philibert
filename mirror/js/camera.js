/* Caméra : ouverture, choix de l'objectif, torche, veille, erreurs lisibles.
 * Ne connaît ni l'interface ni le moteur. */
export class ErreurCamera extends Error { constructor(titre, aide) { super(titre); this.aide = aide; } }

function traduire(e) {
  switch (e && e.name) {
    case 'NotAllowedError': return new ErreurCamera('Accès à la caméra refusé', 'Dans Safari, touche le bouton à gauche de l’adresse, puis Réglages du site web, Appareil photo, Autoriser. Recharge ensuite la page.');
    case 'NotFoundError': case 'OverconstrainedError': return new ErreurCamera('Caméra introuvable', 'Cet objectif n’est pas disponible sur cet appareil. Choisis-en un autre.');
    case 'NotReadableError': case 'AbortError': return new ErreurCamera('Caméra déjà utilisée', 'Une autre application l’occupe. Ferme-la, puis réessaie.');
    default: return new ErreurCamera('La caméra ne démarre pas', (e && e.message) || 'Réessaie dans un instant.');
  }
}

/* Objectif arrière le plus polyvalent. iOS expose des caméras « virtuelles »
 * (triple, double grand-angle) qui passent seules en macro de près ; Safari
 * donne leur distance minimale de mise au point. */
const CLE_AUTO = 'cardmirror.objectif.auto';
const lireAuto = () => { try { return localStorage.getItem(CLE_AUTO) || ''; } catch { return ''; } };
export function meilleurObjectif(liste) {
  const notes = liste.map((d) => {
    let c = {}; try { c = d.getCapabilities?.() || {}; } catch { /* non pris en charge */ }
    const nom = (d.label || '').toLowerCase(), arriere = c.facingMode?.includes('environment') || /arri|back|rear/.test(nom), f = c.focusDistance?.min;
    if (!arriere) return null;
    const virtuelle = /tripl/.test(nom) ? 3 : /dual wide|double grand|deux.*grand|grand.*double/.test(nom) ? 2 : 0;
    // de près d'abord ; à égalité, la caméra virtuelle, qui garde le cadre normal
    return { id: d.deviceId, note: virtuelle + (Number.isFinite(f) && f > 0 && f <= 0.06 ? (virtuelle ? 4 : 1) : 0) };
  }).filter(Boolean).sort((a, b) => b.note - a.note);
  return notes[0]?.note > 0 ? notes[0].id : '';
}

export class Camera {
  constructor(video) { this.video = video; this.flux = null; this.verrou = null; this.surCoupure = null; this.demande = 0; }
  get active() { return !!this.flux; }
  get piste() { return this.flux ? this.flux.getVideoTracks()[0] : null; }

  async ouvrir({ face, objectif, large, cadence = 30 }) {
    if (!window.isSecureContext) throw new ErreurCamera('Adresse non sécurisée', 'iOS n’autorise la caméra qu’en HTTPS. Ouvre l’application par son adresse https://.');
    if (!navigator.mediaDevices?.getUserMedia) throw new ErreurCamera('Navigateur non compatible', 'Ouvre cette page dans Safari, sur iOS 16.4 ou plus récent.');
    this.fermer();
    const n = ++this.demande;
    const taille = { width: { ideal: large }, height: { ideal: Math.round(large * 9 / 16) }, frameRate: { ideal: cadence } };
    const auto = !objectif && face !== 'user'; if (auto) objectif = lireAuto();
    const essayer = (v) => navigator.mediaDevices.getUserMedia({ audio: false, video: v });
    let flux;
    try {
      try { flux = await essayer(objectif ? { ...taille, deviceId: { exact: objectif } } : { ...taille, facingMode: { ideal: face } }); }
      catch (e) {   // objectif mémorisé disparu : retour au choix d'iOS
        if (!objectif || (e.name !== 'OverconstrainedError' && e.name !== 'NotFoundError')) throw e;
        flux = await essayer({ ...taille, facingMode: { ideal: face } });
      }
      if (auto && n === this.demande) {   // une fois l'accès accordé, passer sur le meilleur objectif et s'en souvenir
        const mieux = meilleurObjectif((await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput' && d.deviceId)), pris = flux.getVideoTracks()[0].getSettings?.().deviceId;
        if (mieux && mieux !== pris) { flux.getTracks().forEach((t) => t.stop()); try { flux = await essayer({ ...taille, deviceId: { exact: mieux } }); } catch { flux = await essayer({ ...taille, facingMode: { ideal: face } }); } }
        try { localStorage.setItem(CLE_AUTO, mieux); } catch { /* sans gravité */ }
      }
    } catch (e) { throw traduire(e); }
    if (n !== this.demande) { flux.getTracks().forEach((t) => t.stop()); return false; }   // fermée entre-temps
    this.flux = flux;
    this.piste.addEventListener('ended', () => { if (this.flux === flux) { this.fermer(); this.surCoupure?.(); } });
    this.video.srcObject = flux;
    try { await this.video.play(); } catch (e) { if (e.name !== 'AbortError') { this.fermer(); throw traduire(e); } }
    // caméra virtuelle : cadre normal (1x), le passage en macro reste automatique
    const z = this.piste?.getCapabilities?.().zoom; if (z && z.min <= 1 && z.max >= 1 && this.piste.getSettings().zoom !== 1) await this.piste.applyConstraints({ advanced: [{ zoom: 1 }] }).catch(() => {});
    if (n !== this.demande) return false;
    this.veille(true);
    return true;
  }

  fermer() {
    this.demande++;
    this.flux?.getTracks().forEach((t) => t.stop());
    this.flux = null; this.video.srcObject = null; this.veille(false);
  }

  /** Vrai si l'image est celle d'une caméra tournée vers l'utilisateur (aperçu en miroir). */
  get miroir() { return this.piste?.getSettings?.().facingMode === 'user'; }

  /** Objectifs présents ; iOS ne donne leurs noms qu'une fois l'accès accordé. */
  async objectifs() {
    const l = await navigator.mediaDevices.enumerateDevices();
    return l.filter((d) => d.kind === 'videoinput' && d.deviceId).map((d, i) => ({ id: d.deviceId, nom: d.label || `Objectif ${i + 1}` }));
  }

  get torchePossible() { return !!this.piste?.getCapabilities?.().torch; }
  async torche(oui) { try { await this.piste.applyConstraints({ advanced: [{ torch: oui }] }); return true; } catch { return false; } }

  /** Empêche l'écran de se verrouiller pendant l'utilisation. */
  async veille(oui) {
    try {
      if (!oui) { const v = this.verrou; this.verrou = null; await v?.release(); }
      else if ('wakeLock' in navigator && !this.verrou) {
        const v = await navigator.wakeLock.request('screen');
        if (!this.flux) { v.release(); return; }
        this.verrou = v; v.addEventListener('release', () => { if (this.verrou === v) this.verrou = null; });
      }
    } catch { /* non pris en charge, ou batterie faible */ }
  }
}
