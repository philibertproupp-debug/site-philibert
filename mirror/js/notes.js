/* Bloc-notes : liste, recherche, texte, listes à cocher, dessin (stylo, feutre,
 * surligneur, gomme, annuler, rétablir). Tout fonctionne réellement et reste sur
 * l'appareil. Ne connaît pas la caméra : le tour lui est branché par app.js. */
const CLE = 'notes.v1', J = 864e5, $ = (i) => document.getElementById(i);
const COULEURS = ['encre', '#1f6fe5', '#2fa04e', '#f0b400', '#e2382f'];
const OUTILS = { stylo: 3.6, feutre: 8, surligneur: 20 };
let notes = [], n = null, tour, outil = 'stylo', couleur = 'encre', trait = null, passe = [], futur = [], filtre = '';

const exemples = () => { const t = Date.now(), l = (a) => a.map(([x, k = 0]) => ({ x, k })); return [
  { id: 'a', m: t - 0.3 * J, l: l([['Courses'], ['Citrons', 2], ['Café', 2], ['Pâtes', 1], ['Lessive', 1]]), d: [] },
  { id: 'b', m: t - 2 * J, l: l([['À faire cette semaine'], ['Appeler le garage'], ['Rendre le livre à la bibliothèque'], ['Réserver le train']]), d: [] },
  { id: 'c', m: t - 11 * J, l: l([['Films à voir'], ['Le Grand Bleu'], ['Les Évadés'], ['Parasite']]), d: [] }]; };
try { notes = JSON.parse(localStorage.getItem(CLE)); } catch { /* stockage refusé */ } if (!Array.isArray(notes)) notes = exemples();
function garder() { try { localStorage.setItem(CLE, JSON.stringify(notes)); } catch { avertir('Espace insuffisant : cette note ne sera pas conservée.'); } }
const jour = (d) => new Date(d).setHours(0, 0, 0, 0), creerEl = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const court = (m) => { const k = Math.round((jour(Date.now()) - jour(m)) / J); return k === 0 ? new Date(m).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : k === 1 ? 'Hier' : k < 7 ? new Date(m).toLocaleDateString('fr-FR', { weekday: 'long' }) : new Date(m).toLocaleDateString('fr-FR'); };
const groupe = (o) => { if (o.epingle) return 'Épinglées'; const k = Math.round((jour(Date.now()) - jour(o.m)) / J); return k <= 0 ? 'Aujourd’hui' : k === 1 ? 'Hier' : k <= 7 ? '7 jours précédents' : k <= 30 ? '30 jours précédents' : 'Plus ancien'; };
const vide = (o) => !o.d.length && !o.l.some((a) => a.x.trim());

/* ---------- liste ---------- */
export function lister() {
  const z = $('nl-liste'); z.replaceChildren(); let g = '', bloc;
  const q = filtre.trim().toLowerCase(), v = notes.filter((o) => !q || o.l.some((a) => a.x.toLowerCase().includes(q))).sort((a, b) => !!b.epingle - !!a.epingle || b.m - a.m);
  for (const o of v) {
    const G = groupe(o); if (G !== g) { g = G; z.append(creerEl('h2', '', G)); bloc = creerEl('div', 'nl-bloc'); z.append(bloc); }
    const r = creerEl('div', 'nl-rang'), b = creerEl('button', 'nl-note'), s = creerEl('button', 'nl-suppr', 'Supprimer'), t = o.l.filter((a) => a.x.trim()), p = creerEl('span', 'nl-ap');
    p.append(creerEl('time', '', court(o.m)), ` ${t[1]?.x || (o.d.length ? 'Dessin' : 'Aucun texte supplémentaire')}`); b.append(creerEl('b', '', t[0]?.x || 'Nouvelle note'), p);
    b.onclick = () => ouvrir(o); s.onclick = () => { notes = notes.filter((a) => a !== o); garder(); lister(); }; r.append(b, s); bloc.append(r);
  }
  if (!v.length) z.append(creerEl('p', 'nl-rien', q ? 'Aucun résultat' : 'Aucune note'));
  $('nl-compte').textContent = `${notes.length} note${notes.length > 1 ? 's' : ''}`;
}
/* ---------- note ---------- */
function ouvrir(o, neuve) {
  n = o; passe = []; futur = []; const T = $('ne-texte'); T.replaceChildren(...(o.l.length ? o.l : [{ x: '', k: 0 }]).map(ligne)); dater(); dessinMode(false); tour.montrer('note'); $('ne-page').scrollTop = 0; ajuster();
  if (neuve) T.focus();
}
function ligne(a) { const d = creerEl('div', ['', 'tache', 'tache fait'][a.k]); if (a.x) d.textContent = a.x; else d.append(document.createElement('br')); return d; }
const dater = () => { $('ne-date').textContent = new Date(n.m).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) + ' à ' + court2(n.m) + (tour.voit() ? '.' : ''); };
const court2 = (m) => new Date(m).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
const nouvelle = () => { if (n) quitter(false); const o = { id: String(Date.now()), m: Date.now(), l: [], d: [] }; notes.unshift(o); ouvrir(o, true); };
function relire() {
  n.l = [...$('ne-texte').childNodes].map((e) => ({ x: (e.textContent || '').replace(/\u00a0/g, ' '), k: e.classList?.contains('fait') ? 2 : e.classList?.contains('tache') ? 1 : 0 }));
  n.m = Date.now(); garder();
}
function quitter(retour = true) { tour.arreter(); dessinMode(false); if (n && vide(n)) { notes = notes.filter((a) => a !== n); garder(); } n = null; $('ne-texte').blur(); if (retour) { lister(); tour.montrer('notes'); } }

/* ---------- dessin ---------- */
const toile = $('ne-toile'), X = toile.getContext('2d'); let ech = 1;
function ajuster() {
  if (!n || !toile.isConnected) return; const P = $('ne-page'), F = $('ne-feuille'); ech = P.clientWidth / 390;
  let bas = 0; for (const t of n.d) for (let i = 1; i < t.p.length; i += 2) bas = Math.max(bas, t.p[i]);
  F.style.minHeight = Math.max(P.clientHeight, bas * ech + 160) + 'px'; const d = Math.min(devicePixelRatio || 1, 3), L = F.clientWidth, H = F.offsetHeight;
  toile.width = L * d; toile.height = H * d; toile.style.height = H + 'px'; X.setTransform(d * ech, 0, 0, d * ech, 0, 0); peindre();
}
function peindre() { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, toile.width, toile.height); X.restore(); n.d.forEach(tracer); if (trait) tracer(trait); }
function tracer(t) {
  const p = t.p; X.lineCap = X.lineJoin = 'round'; X.lineWidth = t.w; X.globalAlpha = t.o === 'surligneur' ? 0.32 : 1; X.strokeStyle = t.c === 'encre' ? getComputedStyle($('note')).color : t.c;
  X.beginPath(); X.moveTo(p[0], p[1]); if (p.length < 5) X.lineTo(p[p.length - 2] + 0.01, p[p.length - 1]);
  for (let i = 2; i < p.length - 2; i += 2) X.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
  if (p.length > 4) X.lineTo(p[p.length - 2], p[p.length - 1]); X.stroke(); X.globalAlpha = 1;
}
function changer(d) { passe.push(n.d); futur = []; n.d = d; n.m = Date.now(); garder(); boutons(); peindre(); }
function boutons() { $('nd-annuler').disabled = !passe.length; $('nd-retablir').disabled = !futur.length; }
$('nd-annuler').onclick = () => { if (passe.length) { futur.push(n.d); n.d = passe.pop(); garder(); boutons(); peindre(); } };
$('nd-retablir').onclick = () => { if (futur.length) { passe.push(n.d); n.d = futur.pop(); garder(); boutons(); peindre(); } };
function dessinMode(oui) {
  $('note').classList.toggle('dessine', oui); if (oui) $('ne-texte').blur(); $('ne-texte').contentEditable = String(!oui);
  if (!oui) { trait = null; return; } boutons(); choisir();
}
function choisir() { document.querySelectorAll('[data-outil]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.outil === outil)); document.querySelectorAll('[data-couleur]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.couleur === couleur)); }
const ou = (e) => { const r = toile.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / ech * 10) / 10, Math.round((e.clientY - r.top) / ech * 10) / 10]; };
function gommer([x, y]) {
  const reste = n.d.filter((t) => { for (let i = 0; i < t.p.length; i += 2) if (Math.hypot(t.p[i] - x, t.p[i + 1] - y) < 13 + t.w / 2) return false; return true; });
  if (reste.length !== n.d.length) { if (!trait) { trait = { gomme: 1 }; passe.push(n.d); futur = []; } n.d = reste; const t = trait; trait = null; peindre(); trait = t; }
}
let doigt = null;
toile.addEventListener('pointerdown', (e) => { if (doigt != null) return; doigt = e.pointerId; toile.setPointerCapture(e.pointerId);
  if (tour.toucher()) { trait = null; return; }          // tour armé : le geste est vrai, l'encre ne sort pas
  if (outil === 'gomme') { gommer(ou(e)); return; } trait = { o: outil, c: couleur, w: OUTILS[outil], p: ou(e) }; peindre(); });
toile.addEventListener('pointermove', (e) => { if (e.pointerId !== doigt || tour.arme()) return; for (const q of e.getCoalescedEvents?.() || [e]) { if (outil === 'gomme') gommer(ou(q)); else if (trait) { const [x, y] = ou(q), p = trait.p; if (Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) > 1.2) p.push(x, y); } } if (outil !== 'gomme' && trait) peindre(); });
const lever = (e) => { if (e.pointerId !== doigt) return; doigt = null; const t = trait; trait = null; if (!t) return; if (t.gomme) { n.m = Date.now(); garder(); boutons(); } else changer([...n.d, t]); };
toile.addEventListener('pointerup', lever); toile.addEventListener('pointercancel', lever);

/** Ajoute des traits comme s'ils venaient d'être dessinés. */
export function ajouterTraits(t) { if (!n) return; doigt = null; trait = null; changer([...n.d, ...t]); ajuster(); }
export const couleurActive = () => (outil === 'gomme' || outil === 'surligneur' ? 'encre' : couleur);
/** Première zone libre sous le texte, en unités de page. */
export function basDuTexte() { const t = $('ne-texte'), r = t.getBoundingClientRect(), f = $('ne-feuille').getBoundingClientRect(); return t.textContent.trim() ? Math.max(110, (r.bottom - f.top) / ech + 20) : 110; }
export const rafraichirDate = () => n && dater();
let av; export function avertir(m) { const a = $('ne-avis'); a.textContent = m; a.classList.add('vu'); clearTimeout(av); av = setTimeout(() => a.classList.remove('vu'), 3200); }

/** Appui bref ou appui long, sans menu ni sélection d'iOS. */
function appui(b, bref, long, ms) { let m = 0, fait = false;
  b.addEventListener('pointerdown', () => { fait = false; clearTimeout(m); m = setTimeout(() => { fait = true; long(); }, ms); });
  for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, () => clearTimeout(m));
  b.addEventListener('contextmenu', (e) => e.preventDefault()); b.addEventListener('click', (e) => { if (fait) { e.preventDefault(); fait = false; } else bref(); }); }

export function demarrer(branchement) {
  tour = branchement; garder(); lister();
  appui($('nl-titre'), () => {}, () => tour.panneau(), 1000);
  $('nl-cherche').oninput = (e) => { filtre = e.target.value; lister(); };
  $('nl-neuve').onclick = $('ne-neuve').onclick = nouvelle; $('ne-retour').onclick = () => quitter(); $('ne-ok').onclick = () => { if ($('note').classList.contains('dessine')) { tour.arreter(); dessinMode(false); } else $('ne-texte').blur(); };
  appui($('ne-stylo'), () => dessinMode(true), () => { outil = 'stylo'; dessinMode(true); tour.armer(); }, 550);
  $('nd-couleurs').append(...COULEURS.map((c) => { const b = creerEl('button'); b.dataset.couleur = c; b.style.setProperty('--c', c === 'encre' ? 'currentColor' : c); b.setAttribute('aria-label', ['Noir', 'Bleu', 'Vert', 'Jaune', 'Rouge'][COULEURS.indexOf(c)]); return b; }));
  document.querySelectorAll('[data-outil]').forEach((b) => { b.onclick = () => { outil = b.dataset.outil; choisir(); }; });
  document.querySelectorAll('[data-couleur]').forEach((b) => { b.onclick = () => { couleur = b.dataset.couleur; if (outil === 'gomme') outil = 'stylo'; choisir(); }; });
  const T = $('ne-texte');
  T.addEventListener('input', () => { if (!T.firstElementChild) { const x = T.textContent; T.replaceChildren(ligne({ x, k: 0 })); const s = getSelection(); s.selectAllChildren(T.firstChild); s.collapseToEnd(); }
    T.querySelectorAll('.fait').forEach((d) => { if (!d.textContent) d.classList.remove('fait'); }); relire(); ajuster(); });
  T.addEventListener('paste', (e) => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
  T.addEventListener('click', (e) => { const d = e.target.closest?.('.tache'); if (d && e.clientX < d.getBoundingClientRect().left + 34) { d.classList.toggle('fait'); relire(); } });
  T.addEventListener('focus', () => $('note').classList.add('ecrit')); T.addEventListener('blur', () => $('note').classList.remove('ecrit'));
  // garder le clavier ouvert quand on touche la barre
  $('ne-coche').addEventListener('pointerdown', (e) => e.preventDefault());
  $('ne-coche').onclick = () => { let d = getSelection().anchorNode; while (d && d.parentNode !== T) d = d.parentNode; d ||= T.lastElementChild; if (d === T.firstElementChild) { d = ligne({ x: '', k: 0 }); T.firstElementChild.after(d); getSelection().collapse(d, 0); } d.classList.toggle('tache'); d.classList.remove('fait'); relire(); };
  const M = $('ne-menu'); $('ne-plus').onclick = () => { $('ne-epingler').textContent = n.epingle ? 'Désépingler' : 'Épingler la note'; $('ne-partager').hidden = !navigator.share; M.hidden = false; };
  M.onclick = (e) => { if (e.target === M || e.target.id === 'ne-annule') M.hidden = true; };
  $('ne-epingler').onclick = () => { n.epingle = !n.epingle; garder(); M.hidden = true; };
  $('ne-partager').onclick = () => { M.hidden = true; navigator.share({ text: n.l.map((a) => a.x).join('\n') }).catch(() => {}); };
  $('ne-supprimer').onclick = () => { M.hidden = true; n.l = []; n.d = []; quitter(); };
  // clavier d'iOS : la note se réduit à la partie visible, la barre reste au-dessus des touches
  const V = window.visualViewport; const caler = () => { const k = innerHeight - V.height > 120, N = $('note'); N.classList.toggle('clavier', k); N.style.height = k ? V.height + 'px' : ''; N.style.bottom = k ? 'auto' : ''; N.style.top = k ? V.offsetTop + 'px' : ''; };
  if (V) { V.addEventListener('resize', caler); V.addEventListener('scroll', caler); }
  addEventListener('resize', ajuster); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => n && peindre());
}
