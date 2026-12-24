/* Interface : relie la caméra, la boucle vidéo, la décision et les écrans. */
import { Camera } from './camera.js';
import { Moteur } from './moteur.js';
import { Boucle } from './boucle.js';
import { Decision, SEUILS } from './decision.js';
import { reglages, surChangement } from './reglages.js';
import { carteHTML, nom, abrege, enseigne, valeur, picto } from './cartes.js';
import * as Voix from './voix.js';
import * as Labo from './labo.js';
import * as Notes from './notes.js';
import { ecrireCarte } from './ecriture.js';

const $ = (id) => document.getElementById(id);
const fr = () => reglages.lettres === 'fr';
const camera = new Camera($('video')), moteur = new Moteur(), boucle = new Boucle($('video'), moteur), decision = new Decision();
let ecran = 'notes', bilan = [], derniere = null, essai = null;
const cote = () => (reglages.finesse === 'haute' ? 1280 : 960);
const large = () => (reglages.finesse === 'haute' ? 1280 : 960);

/* ---------- navigation ---------- */
function montrer(id) { ecran = id; document.documentElement.classList.toggle('panneau', id !== 'notes' && id !== 'note'); document.querySelectorAll('.ecran').forEach((e) => { e.classList.toggle('actif', e.id === id); e.inert = e.id !== id; }); }
function alerter(titre, texte) { $('alerte-titre').textContent = titre; $('alerte-texte').textContent = texte; $('alerte').hidden = false; $('alerte-ok').focus(); }
$('alerte-ok').onclick = () => { $('alerte').hidden = true; };
function accueil() { arreter(); montrer('accueil'); }
document.querySelectorAll('[data-retour]').forEach((b) => { b.onclick = accueil; });
document.querySelectorAll('[data-vers]').forEach((b) => { b.onclick = () => (b.dataset.vers === 'reglage' ? ouvrirApercu() : (b.dataset.vers === 'labo' && afficherMesures(), montrer(b.dataset.vers))); });

/* ---------- caméra + boucle ---------- */
function arreter() { boucle.arreter(); camera.fermer(); $('video').classList.remove('miroir'); Voix.taire(); $('torche').setAttribute('aria-pressed', 'false'); }
async function lancer(surResultat) {
  decision.options.sensibilite = reglages.sensibilite; decision.vider();
  try {
    const ouverte = await camera.ouvrir({ face: reglages.face, objectif: reglages.objectif, large: large() });
    if (!ouverte) return false;
    $('video').classList.toggle('miroir', camera.miroir);
    boucle.demarrer({ cote, surResultat, surErreur: (e) => { accueil(); alerter('La lecture s’est arrêtée', e.message); } });
    return true;
  } catch (e) { accueil(); alerter(e.message, e.aide || 'Réessaie dans un instant.'); return false; }
}
camera.surCoupure = () => { if (tour) { desarmer(); return Notes.avertir('Interrompu'); } if (ecran === 'scene') return finScene(true); accueil(); alerter('Caméra interrompue', 'iOS a repris la caméra. Relance quand tu veux.'); };
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !camera.active) return;
  camera.veille(true); $('video').play().catch(() => {});
});

/* ---------- aperçu ---------- */
let figee = null;
async function ouvrirApercu() {
  montrer('reglage'); decision.options.plusieurs = reglages.plusieurs; figee = null;
  $('lu').innerHTML = '<span class="attente">Montre une carte</span>'; $('conseil').textContent = ''; $('mesure').textContent = ''; $('jauge').style.transform = '';
  $('retourner').textContent = reglages.face === 'user' ? 'Caméra arrière' : 'Caméra avant';
  if (!await lancer(apercu)) return;
  $('torche').hidden = !camera.torchePossible;
  const l = await camera.objectifs(), s = $('objectif'); s.replaceChildren(new Option('Objectif automatique', ''));
  l.forEach((o) => s.add(new Option(o.nom, o.id))); s.value = l.some((o) => o.id === reglages.objectif) ? reglages.objectif : '';
  s.closest('.choix').hidden = l.length < 2;
}
function apercu(r) {
  const t = performance.now();
  for (const e of decision.image(r.det, t)) if (e.type === 'validee') figee = { ...e, t };
  const m = decision.meilleure; let doute = null;
  if (figee && t - figee.t < 2600 && !(m && m.carte !== figee.carte && m.total > 3)) {
    if ($('lu').dataset.c !== 'v' + figee.carte) { $('lu').dataset.c = 'v' + figee.carte; $('lu').innerHTML = carteHTML(figee.carte, fr()) + `<span>${nom(figee.carte)}</span>`; }
    $('jauge').style.transform = `scaleX(${m && m.carte === figee.carte ? m.confiance : figee.confiance})`;
  } else {
    doute = m && t - m.vue < 500 && m.total > 1.5 ? m : null; const c = doute ? 'd' : 'a';
    if ($('lu').dataset.c !== c) { $('lu').dataset.c = c; $('lu').innerHTML = doute ? '<span class="attente">Lecture en cours…</span>' : '<span class="attente">Montre une carte</span>'; }
    $('jauge').style.transform = `scaleX(${doute ? Math.min(doute.total / SEUILS[reglages.sensibilite].total, 1) * .8 : 0})`;
  }
  const f = boucle.fluidite; if (f) $('mesure').textContent = `${Math.round(f.cadence)} images/s, ${Math.round(f.moteur)} ms`;
  const grande = Math.max(0, ...r.det.map((d) => d.taille));
  $('conseil').textContent = r.lumiere < 28 ? 'Il fait très sombre : rapproche une lumière.' : r.det.length && grande < 11 ? 'Rapproche un peu la carte.' : r.det.length === 0 && r.nettete < 12 ? 'Image floue ou vide : éloigne la carte, ou change d’objectif.' : '';
  tracer(r);
}
function tracer(r) {
  const c = $('calque'), d = Math.min(devicePixelRatio || 1, 2), L = c.clientWidth, H = c.clientHeight;
  if (c.width !== L * d || c.height !== H * d) { c.width = L * d; c.height = H * d; }
  const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, L, H);
  const e = Math.max(L / r.l, H / r.h), ox = (L - r.l * e) / 2, oy = (H - r.h * e) / 2, mi = camera.miroir;
  for (const a of r.det) {
    if (a.p < 0.4) continue;
    let px = a.x * r.l * e + ox, py = a.y * r.h * e + oy, vx = a.dx * r.l * e, vy = a.dy * r.h * e; if (mi) { px = L - px; vx = -vx; }
    const n = Math.hypot(vx, vy) || 1; x.save(); x.translate(px, py); x.rotate(Math.atan2(vy, vx) - Math.PI / 2);
    const w = n * .85, h = n * 1.25, k = Math.min(w, h) * .4; x.strokeStyle = a.p > .85 ? '#c8a866' : '#ffffff80'; x.lineWidth = 2; x.beginPath();
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.moveTo(sx * w, sy * (h - k)); x.lineTo(sx * w, sy * h); x.lineTo(sx * (w - k), sy * h); }
    x.stroke(); x.restore();
  }
}
$('retourner').onclick = () => { reglages.face = reglages.face === 'user' ? 'environment' : 'user'; reglages.objectif = ''; ouvrirApercu(); };
$('objectif').onchange = (e) => { reglages.objectif = e.target.value; ouvrirApercu(); };
$('torche').onclick = async () => { const b = $('torche'), v = b.getAttribute('aria-pressed') !== 'true'; if (await camera.torche(v)) b.setAttribute('aria-pressed', v); };

/* ---------- scène ---------- */
let minuterie = 0, consigne = 0;
async function commencer() {
  if (reglages.voix) Voix.amorcer();           // doit rester dans le geste
  bilan = []; derniere = null; decision.options.plusieurs = reglages.plusieurs;
  $('murmure').textContent = ''; $('face').hidden = true; montrer('scene');
  $('consigne').classList.add('vu'); clearTimeout(consigne); consigne = setTimeout(() => $('consigne').classList.remove('vu'), 2600);
  const t0 = performance.now();
  await lancer((r) => {
    for (const e of decision.image(r.det, performance.now())) {
      bilan.push({ ...e, t: performance.now() - t0 });
      if (e.type !== 'validee') continue;
      derniere = e.carte;
      if (reglages.voix) Voix.direCarte(e.carte);
      if (reglages.murmure) { $('murmure').style.opacity = reglages.eclat / 100; $('murmure').textContent = abrege(e.carte, fr()); }
    }
  });
}
function finScene(coupee = false) {
  // ce qui restait en suspens au moment d'arrêter est signalé, jamais affirmé
  bilan.push(...decision.solde()); arreter(); clearTimeout(minuterie); clearTimeout(consigne); $('consigne').classList.remove('vu'); afficherBilan(); montrer('bilan');
  if (coupee) alerter('Caméra interrompue', 'iOS a repris la caméra. Les cartes déjà lues sont conservées.');
}
const scene = $('scene'); let tape = 0;
scene.addEventListener('pointerdown', (e) => { if (!e.isPrimary) return; clearTimeout(minuterie); minuterie = setTimeout(() => { minuterie = 0; finScene(); }, 1000); });
scene.addEventListener('pointerup', (e) => {
  if (!e.isPrimary || !minuterie) return; clearTimeout(minuterie); minuterie = 0;
  if (!$('face').hidden) { $('face').hidden = true; tape = 0; return; }
  if (e.timeStamp - tape < 380) { tape = 0; if (derniere != null) montrerFace(derniere); } else tape = e.timeStamp;
});
scene.addEventListener('pointercancel', () => { clearTimeout(minuterie); minuterie = 0; });
scene.addEventListener('contextmenu', (e) => e.preventDefault());
function montrerFace(c) {
  const p = picto(Math.floor(c / 13)), i = `<span>${valeur(c, fr())}${p}</span>`;
  $('face').innerHTML = `<div class="grande ${enseigne(c).rouge ? 'rouge' : ''}" role="img" aria-label="${nom(c)}">${i}${i}${p}</div>`; $('face').hidden = false;
}
$('commencer').onclick = commencer; $('reprendre').onclick = commencer;

/* ---------- le tour des notes ----------
 * Armé par un appui long sur le stylo. Chaque carte validée devient des traits
 * dans la note ; la caméra s'éteint dès que le compte y est. */
let tour = null;
async function armer() {
  desarmer(); const ce = tour = { lues: [], voit: false, haut: Notes.basDuTexte() };
  if (reglages.voix) Voix.amorcer();
  decision.options.plusieurs = false; decision.options.sensibilite = reglages.sensibilite; decision.vider();
  try {
    await moteur.charger();
    if (tour !== ce || !await camera.ouvrir({ face: reglages.face, objectif: reglages.objectif, large: large() }) || tour !== ce) { if (tour === ce) desarmer(); return; }
    boucle.demarrer({ cote, calme: 55, surErreur: () => { desarmer(); Notes.avertir('Interrompu'); }, surResultat: (r) => {
      if (tour !== ce) return; if (!ce.voit) { ce.voit = true; Notes.rafraichirDate(); }
      for (const e of decision.image(r.det, performance.now())) {
        if (e.type !== 'validee' || ce.lues.includes(e.carte) || tour !== ce) continue;
        const total = +reglages.nombre; Notes.ajouterTraits(ecrireCarte(e.carte, { style: reglages.ecriture, francais: fr(), rang: ce.lues.length, total, couleur: Notes.couleurActive(), haut: ce.haut }));
        ce.lues.push(e.carte); if (ce.lues.length >= total) desarmer(); if (reglages.voix) Voix.direCarte(e.carte);
      }
    } });
  } catch (e) { if (tour === ce) { desarmer(); Notes.avertir(e.message); } }
}
function desarmer() { if (!tour) return; tour = null; boucle.arreter(); camera.fermer(); Notes.rafraichirDate(); }
Notes.demarrer({ montrer, armer, arreter: desarmer, arme: () => !!tour, voit: () => !!tour?.voit, panneau: () => montrer('accueil'),
  /** Un doigt se pose. Vrai : le geste ne doit rien tracer. */
  toucher: () => { if (!tour) return false; if (tour.lues.length) desarmer(); return true; } });
$('vers-notes').onclick = () => { Notes.lister(); montrer('notes'); };

/* ---------- bilan ---------- */
function afficherBilan() {
  const n = bilan.filter((e) => e.type === 'validee').length;
  $('bilan-titre').textContent = n === 0 ? 'Aucune carte lue' : n === 1 ? 'Une carte lue' : `${n} cartes lues`;
  $('copier').hidden = !bilan.length;
  $('liste').innerHTML = bilan.length ? '' : '<li class="vide">Vérifie qu’un coin de la carte est visible, net et éclairé. L’aperçu caméra montre ce que voit l’application.</li>';
  for (const e of bilan) {
    const li = document.createElement('li'), b = document.createElement('button'), sur = e.type === 'validee';
    b.className = sur ? '' : 'doute';
    b.innerHTML = carteHTML(e.carte, fr()) + `<span>${sur ? nom(e.carte) : `Incertaine${e.rival >= 0 ? `, ou ${nom(e.rival)}` : ''}`}</span><span class="n">${sur ? `${Math.floor(e.confiance * 100)} %` : 'à vérifier'}</span>`;
    b.onclick = () => { montrer('scene'); montrerFace(e.carte); const f = () => { montrer('bilan'); $('face').hidden = true; }; $('face').addEventListener('pointerup', (x) => { x.stopPropagation(); clearTimeout(minuterie); minuterie = 0; f(); }, { once: true }); };
    li.append(b); $('liste').append(li);
  }
}
$('copier').onclick = async (ev) => {
  const t = bilan.map((e) => (e.type === 'validee' ? nom(e.carte) : `${nom(e.carte)} (incertaine)`)).join('\n');
  try { await navigator.clipboard.writeText(t); ev.target.textContent = 'Liste copiée'; } catch { ev.target.textContent = 'Copie refusée par iOS'; }
  setTimeout(() => { ev.target.textContent = 'Copier la liste'; }, 1800);
};

/* ---------- réglages ---------- */
document.querySelectorAll('[data-cle]').forEach((i) => {
  const c = i.dataset.cle; if (i.type === 'checkbox') { i.checked = reglages[c]; i.onchange = () => { reglages[c] = i.checked; }; } else { i.value = reglages[c]; i.oninput = () => { reglages[c] = +i.value; }; }
});
document.querySelectorAll('.segments input').forEach((i) => { i.checked = reglages[i.name] === i.value; i.onchange = () => { reglages[i.name] = i.value; if (i.name === 'face') reglages.objectif = ''; }; });
surChangement((k, v) => { document.querySelectorAll(`.segments input[name="${k}"]`).forEach((i) => { i.checked = i.value === v; }); $('rang-eclat').hidden = !reglages.murmure; });
$('rang-eclat').hidden = !reglages.murmure;
$('essai-voix').hidden = !Voix.voixPossible; $('essai-voix').onclick = () => Voix.direCarte(19);

/* ---------- tests ---------- */
Labo.CONDITIONS.forEach(([id, n]) => $('condition').add(new Option(n, id)));
const pc = (v) => (v == null ? '–' : `${(v * 100).toFixed(v === 1 ? 0 : 1).replace('.', ',')} %`);
function afficherMesures() {
  const r = Labo.resume(Labo.lire()), vide = !r.essais; $('exporter').hidden = $('effacer').hidden = vide;
  $('mesures').innerHTML = vide ? '<p class="intro">Aucune mesure pour l’instant.</p>' :
    `<div class="tete"><div><b>${pc(r.taux)}</b><span>${r.justes} justes sur ${r.essais}</span></div><div><b>${r.fausses}</b><span>fausse${r.fausses > 1 ? 's' : ''} lecture${r.fausses > 1 ? 's' : ''}</span></div></div>
     <p class="intro">${r.temps ? `Temps moyen de lecture : ${Math.round(r.temps)} ms. ` : ''}${r.cadence ? `Fluidité : ${Math.round(r.cadence)} images/s.` : ''}</p>` +
    r.par.map((c) => `<div class="barre"><div><span>${c.nom}</span><span>${c.justes}/${c.essais}${c.temps ? `, ${Math.round(c.temps)} ms` : ''}</span></div><i style="--v:${c.taux * 100}%"></i></div>`).join('');
}
$('lancer-test').onclick = async () => {
  const cond = Labo.CONDITIONS.find((c) => c[0] === $('condition').value); decision.options.plusieurs = false;
  essai = { cond, cartes: Labo.tirage(+$('lot').value), i: 0, pause: 0 }; $('essai-condition').textContent = cond[2];
  montrer('essai'); demander(); await lancer(surEssai);
};
function demander() {
  const c = essai.cartes[essai.i]; Object.assign(essai, { fausses: 0, depuis: null }); decision.vider();
  $('avancee').textContent = `${essai.i + 1} sur ${essai.cartes.length}`; $('attendue').innerHTML = carteHTML(c, fr()); $('attendue-nom').textContent = nom(c); $('verdict').textContent = '';
}
function surEssai(r) {
  const t = performance.now(); if (!essai || t < essai.pause) return;
  const att = essai.cartes[essai.i];
  // la carte précédente encore dans le champ ne compte pas comme une erreur
  if (essai.avant != null) { essai.absente = r.det.some((d) => d.carte === essai.avant) ? 0 : (essai.absente || 0) + 1; if (essai.absente > 5) essai.avant = null; }
  const det = r.det.filter((d) => d.carte !== essai.avant);
  if (det.length && essai.depuis == null) essai.depuis = t - (r.msImage + r.msMoteur);
  for (const e of decision.image(det, t)) if (e.type === 'validee') {
    if (e.carte === att) return clore(e, t - essai.depuis);
    essai.fausses++; $('verdict').textContent = `Lu : ${nom(e.carte)}. Compté comme erreur.`; decision.vider(); essai.depuis = null;
  }
}
function clore(e, ms) {
  const att = essai.cartes[essai.i], f = boucle.fluidite;
  const ok = Labo.noter({ date: Date.now(), condition: essai.cond[0], attendue: att, lue: e ? e.carte : null, confiance: e?.confiance, ms, fausses: essai.fausses, cadence: f?.cadence });
  essai.avant = e ? e.carte : null; essai.absente = 0; essai.i++;
  if (!ok) { finEssai(); return alerter('Mesure non enregistrée', 'Safari refuse le stockage, souvent à cause de la navigation privée.'); }
  if (essai.i >= essai.cartes.length) return finEssai();
  const v = e ? `Juste, en ${Math.round(ms)} ms` : ''; demander(); $('verdict').textContent = v; essai.pause = performance.now() + 350;
}
function finEssai() { essai = null; arreter(); afficherMesures(); montrer('labo'); }
$('passer').onclick = () => essai && clore(null, NaN); $('stop-test').onclick = finEssai;
$('effacer').onclick = (ev) => { const b = ev.target; if (b.dataset.sur) { delete b.dataset.sur; b.textContent = 'Effacer'; Labo.effacer(); afficherMesures(); } else { b.dataset.sur = 1; b.textContent = 'Toucher encore pour effacer'; setTimeout(() => { delete b.dataset.sur; b.textContent = 'Effacer'; }, 2500); } };
$('exporter').onclick = async () => {
  const f = new File([Labo.csv(Labo.lire(), (c) => abrege(c, fr()))], 'card-mirror-mesures.csv', { type: 'text/csv' });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch { /* annulé */ } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
$('photo').onchange = async (ev) => {
  const f = ev.target.files[0]; ev.target.value = ''; if (!f) return; const t = $('photo-toile'), txt = $('photo-texte'); txt.textContent = 'Analyse…';
  const img = new Image(); img.src = URL.createObjectURL(f);
  try {
    await img.decode(); const e = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight)); t.width = img.naturalWidth * e; t.height = img.naturalHeight * e; t.hidden = false;
    const x = t.getContext('2d'); x.drawImage(img, 0, 0, t.width, t.height);
    const r = await moteur.analyser(t, 1280, { budget: 160 }), sures = new Set(), doutes = new Set();
    r.det.filter((d) => d.p >= .5).forEach((d) => (d.p >= .85 ? sures : doutes).add(d.carte)); sures.forEach((c) => doutes.delete(c));
    x.lineWidth = Math.max(2, t.width / 320); for (const d of r.det.filter((a) => a.p >= .5)) { x.strokeStyle = d.p >= .85 ? '#c8a866' : '#fff'; x.beginPath(); x.arc(d.x * t.width, d.y * t.height, d.taille * 1.35, 0, 7); x.stroke(); }
    txt.textContent = (sures.size ? `Lu : ${[...sures].map(nom).join(', ')}.` : 'Aucune carte lue avec certitude.') + (doutes.size ? ` Incertain : ${[...doutes].map(nom).join(', ')}.` : '');
  } catch (e) { txt.textContent = 'Cette image ne peut pas être lue.'; console.warn(e); } finally { URL.revokeObjectURL(img.src); }
};

/* ---------- démarrage ---------- */
montrer('notes');
moteur.charger().then(() => { $('commencer').disabled = false; $('etat').textContent = 'Un seul coin visible suffit.'; })
  .catch((e) => { $('etat').textContent = 'Le moteur n’a pas démarré.'; alerter('Moteur indisponible', `${e.message}. Il faut Safari sur iOS 16.4 ou plus récent, et une première ouverture avec connexion.`); });
if (!globalThis.CARD_MIRROR_UNIQUE && window.isSecureContext) navigator.serviceWorker?.register('sw.js').catch(() => {});
