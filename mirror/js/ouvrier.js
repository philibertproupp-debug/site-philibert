/* Fil de calcul séparé : charge le module WebAssembly et ses poids, analyse les
 * images qu'on lui envoie. L'interface n'est jamais bloquée. */
let M, mem, toile, ctx;
const TAILLE_DET = 10;

async function charger({ base, wasm, poids }) {
  const lire = async (f) => { const r = await fetch(base + f); if (!r.ok) throw new Error(`${f} introuvable (${r.status})`); return r.arrayBuffer(); };
  const [w, p] = wasm ? [wasm, poids] : await Promise.all([lire('vision.wasm'), lire('poids.bin')]);
  M = (await WebAssembly.instantiate(w, {})).instance.exports; mem = M.memory;
  // Poids : blocs [nombre, canaux] puis échelles (float32) puis valeurs 8 bits
  const n = M.weights_init(), W = new Float32Array(mem.buffer, M.weights_ptr(), n), v = new DataView(p);
  let o = 0, k = 0;
  while (o < p.byteLength) {
    const nb = v.getUint32(o, true), c = v.getUint32(o + 4, true); o += 8;
    const ech = new Float32Array(c); for (let i = 0; i < c; i++, o += 4) ech[i] = v.getFloat32(o, true);
    if (nb === 0) { W.set(ech, k); k += c; continue; }          // biais, gardés en float32
    const q = new Int8Array(p, o, nb); for (let i = 0; i < nb; i++) W[k + i] = q[i] * ech[i % c];
    k += nb; o += nb;
  }
  if (k !== n) throw new Error('Poids du réseau incomplets');
}

function pixels(m) {
  if (m.pixels) return new Uint8ClampedArray(m.pixels);
  if (!toile || toile.width !== m.l || toile.height !== m.h) { toile = new OffscreenCanvas(m.l, m.h); ctx = toile.getContext('2d', { willReadFrequently: true, alpha: false }); }
  ctx.drawImage(m.image, 0, 0, m.l, m.h); m.image.close();
  return ctx.getImageData(0, 0, m.l, m.h).data;
}

onmessage = async ({ data: m }) => {
  try {
    if (m.type === 'charger') { await charger(m); postMessage({ type: 'pret', toileOk: typeof OffscreenCanvas !== 'undefined' && !!new OffscreenCanvas(1, 1).getContext('2d') }); return; }
    const t0 = performance.now(), px = pixels(m), t1 = performance.now();
    new Uint8Array(mem.buffer, M.input_ptr(), px.length).set(px);
    const n = M.analyse(m.l, m.h, m.filtre, m.budget, 0.25), d = new Float32Array(mem.buffer, M.det_ptr(), Math.max(n, 0) * TAILLE_DET), det = [];
    for (let i = 0; i < n; i++) { const a = d.subarray(i * TAILLE_DET); det.push({ carte: a[0], p: a[1], p2: a[2], x: a[3] / m.l, y: a[4] / m.h, dx: a[5] / m.l, dy: a[6] / m.h, rival: a[9], taille: Math.hypot(a[5], a[6]) }); }
    postMessage({ type: 'resultat', id: m.id, l: m.l, h: m.h, det, lumiere: M.luminance(), nettete: M.sharpness(), msImage: t1 - t0, msMoteur: performance.now() - t1 });
  } catch (e) { postMessage({ type: 'erreur', id: m.id, message: String(e.message || e) }); }
};
