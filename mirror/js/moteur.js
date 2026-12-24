/* Façade du moteur : une image en entrée, une promesse de résultat en sortie. */
export class Moteur {
  constructor() { this.attente = new Map(); this.n = 0; this.toileOk = false; this.pret = null; }

  charger() {
    return this.pret ||= new Promise((ok, non) => {
      // Version « fichier unique » : tout est déjà dans la page (voir atelier/fichier-unique.py)
      const U = globalThis.CARD_MIRROR_UNIQUE;
      this.fil = new Worker(U ? URL.createObjectURL(new Blob([U.ouvrier], { type: 'text/javascript' })) : new URL('./ouvrier.js', import.meta.url));
      const echec = (msg) => { this.pret = null; this.fil.terminate(); this.attente.forEach((a) => a.non(new Error(msg))); this.attente.clear(); non(new Error(msg)); };
      this.fil.onerror = (e) => echec(e.message || 'Le moteur de lecture n’a pas démarré.');
      this.fil.onmessage = ({ data: m }) => {
        if (m.type === 'pret') { this.toileOk = m.toileOk; ok(); return; }
        const a = this.attente.get(m.id);
        if (!a) { if (m.type === 'erreur') echec(m.message); return; }
        this.attente.delete(m.id); m.type === 'erreur' ? a.non(new Error(m.message)) : a.ok(m);
      };
      if (!U) this.fil.postMessage({ type: 'charger', base: new URL('../moteur/', import.meta.url).href });
      else { const o = (b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0)).buffer; this.fil.postMessage({ type: 'charger', wasm: o(U.wasm), poids: o(U.poids) }); }
    });
  }

  /** source : <video>, <canvas> ou <img>. `cote` = plus grand côté analysé, en pixels. */
  async analyser(source, cote = 1280, options = {}) {
    await this.charger();
    const L = source.videoWidth || source.naturalWidth || source.width, H = source.videoHeight || source.naturalHeight || source.height;
    if (!L || !H) return null;
    const e = Math.min(1, cote / Math.max(L, H)), l = Math.round(L * e), h = Math.round(H * e);
    const m = { type: 'image', id: ++this.n, l, h, filtre: options.filtre ?? 1, budget: options.budget ?? 40 }, transfert = [];
    if (this.toileOk && 'createImageBitmap' in window) { m.image = await createImageBitmap(source); transfert.push(m.image); }
    else {   // anciens iOS : lecture des pixels sur le fil principal
      this.toile ||= document.createElement('canvas'); this.toile.width = l; this.toile.height = h;
      const c = this.toile.getContext('2d', { willReadFrequently: true }); c.drawImage(source, 0, 0, l, h);
      m.pixels = c.getImageData(0, 0, l, h).data.buffer; transfert.push(m.pixels);
    }
    return new Promise((ok, non) => { this.attente.set(m.id, { ok, non }); this.fil.postMessage(m, transfert); });
  }
}
