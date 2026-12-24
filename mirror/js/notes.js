/* Bloc-notes complet : dossiers, corbeille, liste ou galerie, tri, recherche,
 * mise en forme, listes, photos, papier, dessin. Tout fonctionne réellement et
 * reste sur l'appareil. Ne connaît pas la caméra : app.js y branche le tour. */
const CLE = 'notes.v1', CLE_D = 'notes.dossiers', CLE_V = 'notes.vue', J = 864e5, $ = (i) => document.getElementById(i);
const lireCle = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const COULEURS = [['encre', 'Noir'], ['#1f6fe5', 'Bleu'], ['#2fa04e', 'Vert'], ['#f0b400', 'Jaune'], ['#e2382f', 'Rouge']];
const OUTILS = { stylo: [3.6, 1], feutre: [8, 1], surligneur: [20, 0.32], crayon: [2.6, 0.72], gomme: [0, 1] }, EPAISSEURS = [0.5, 0.75, 1, 1.6, 2.4];
const STYLES = ['titre', 'entete', 'mono', 'tache', 'fait', 'puce', 'tiret', 'num'];
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const icone = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const DOSSIER = icone('<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2v7.3a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>'), CORBEILLE = icone('<path d="M5 7h14M10 4h4M7 7l.8 12.5h8.4L17 7M10.3 10.5v5.5M13.7 10.5v5.5"/>');

let notes = lireCle(CLE, null), dossiers = lireCle(CLE_D, []), vue = { galerie: false, tri: 'date', ...lireCle(CLE_V, {}) };
let n = null, dos = '*', tour, filtre = '', outil = 'stylo', couleur = 'encre', taille = { stylo: 2, feutre: 2, surligneur: 2, crayon: 2 }, trait = null, passe = [], futur = [];

const exemples = () => { const t = Date.now(), l = (a) => a.map(([x, k = '']) => ({ x, k })); return [
  { id: 'a', m: t - 0.3 * J, l: l([['Courses', 'titre'], ['Citrons', 'fait'], ['Café', 'fait'], ['Pâtes', 'tache'], ['Lessive', 'tache']]), d: [] },
  { id: 'b', m: t - 2 * J, l: l([['À faire cette semaine', 'titre'], ['Appeler le garage', 'puce'], ['Rendre le livre à la bibliothèque', 'puce'], ['Réserver le train', 'puce']]), d: [] },
  { id: 'c', m: t - 11 * J, l: l([['Films à voir', 'titre'], ['Le Grand Bleu'], ['Les Évadés'], ['Parasite']]), d: [] }]; };
if (!Array.isArray(notes)) notes = exemples();
// ancien format : styles numérotés, première ligne toujours en titre
for (const o of notes) o.l.forEach((a, i) => { if (typeof a.k === 'number') a.k = ['', 'tache', 'fait'][a.k] || (i === 0 ? 'titre' : ''); });
notes = notes.filter((o) => !o.sup || Date.now() - o.sup < 30 * J);
function garder() { try { localStorage.setItem(CLE, JSON.stringify(notes)); localStorage.setItem(CLE_D, JSON.stringify(dossiers)); localStorage.setItem(CLE_V, JSON.stringify(vue)); } catch { avertir('Espace insuffisant : cette note ne sera pas conservée.'); } }

/* ---------- photos : gardées à part, dans IndexedDB ---------- */
const base = () => new Promise((ok, non) => { const r = indexedDB.open('notes', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
const photo = async (id, v) => { const b = await base(); return new Promise((ok, non) => { const s = b.transaction('photos', v ? 'readwrite' : 'readonly').objectStore('photos'), r = v ? s.put(v, id) : s.get(id); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); }); };

/* ---------- dates ---------- */
const jour = (d) => new Date(d).setHours(0, 0, 0, 0), ecart = (m) => Math.round((jour(Date.now()) - jour(m)) / J), heure = (m) => new Date(m).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
const court = (m) => { const k = ecart(m); return k <= 0 ? heure(m) : k === 1 ? 'Hier' : k < 7 ? new Date(m).toLocaleDateString('fr-FR', { weekday: 'long' }) : new Date(m).toLocaleDateString('fr-FR'); };
const groupe = (o) => { if (o.epingle) return 'Épinglées'; if (vue.tri === 'titre') return ''; const k = ecart(o.m); return k <= 0 ? 'Aujourd’hui' : k === 1 ? 'Hier' : k <= 7 ? '7 jours précédents' : k <= 30 ? '30 jours précédents' : String(new Date(o.m).getFullYear()); };
const vide = (o) => !o.d.length && !o.l.some((a) => a.x.trim() || a.k === 'photo'), titreDe = (o) => o.l.find((a) => a.x.trim())?.x || (o.d.length ? 'Nouveau dessin' : 'Nouvelle note');
const nomDossier = (d) => (d === '*' ? 'Toutes les notes' : d === 'corbeille' ? 'Supprimées récemment' : dossiers.find((a) => a.id === d)?.nom || 'Notes');
const dans = (o, d) => (d === 'corbeille' ? !!o.sup : !o.sup && (d === '*' || (o.f || '') === d));

/* ---------- feuilles d'actions et saisie ---------- */
function feuille(actions) {
  const v = $('bn-voile'); v.replaceChildren(); const b = el('div');
  for (const [t, f, c] of actions) { const k = el('button', c || '', t); k.onclick = () => { v.hidden = true; f(); }; b.append(k); }
  const a = el('button', 'bn-annule', 'Annuler'); a.onclick = () => { v.hidden = true; }; v.append(b, a); v.onclick = (e) => { if (e.target === v) v.hidden = true; }; v.className = 'bn bas'; v.hidden = false;
}
function saisir(titre, valeur, f) {
  const v = $('bn-voile'); v.replaceChildren(); const b = el('form', 'bn-saisie'), i = el('input'), z = el('div'), non = el('button', '', 'Annuler'), oui = el('button', 'fort', 'Enregistrer');
  i.value = valeur; i.placeholder = 'Nom'; i.setAttribute('aria-label', titre); non.type = 'button'; non.onclick = () => { v.hidden = true; }; b.onsubmit = (e) => { e.preventDefault(); if (i.value.trim()) { v.hidden = true; f(i.value.trim()); } };
  z.append(non, oui); b.append(el('b', '', titre), i, z); v.append(b); v.onclick = null; v.className = 'bn centre'; v.hidden = false; i.focus();
}

/* ---------- dossiers ---------- */
function ouvrirDossiers() {
  const z = $('nd-liste'); z.replaceChildren();
  const rang = (d, svg) => { const b = el('button', 'nd-rang'), c = el('i', '', notes.filter((o) => dans(o, d)).length); b.innerHTML = svg; b.append(el('span', '', nomDossier(d)), c); b.onclick = () => { dos = d; filtre = $('nl-cherche').value = ''; lister(); tour.montrer('notes'); }; return b; };
  z.append(rang('*', DOSSIER), rang('', DOSSIER));
  for (const d of dossiers) { const r = el('div', 'nl-rang'), s = el('button', 'nl-suppr', 'Supprimer'), m = el('button', 'nl-suppr gris', 'Renommer'); s.onclick = () => { notes.forEach((o) => { if (o.f === d.id) { o.f = ''; o.sup ||= Date.now(); } }); dossiers = dossiers.filter((a) => a !== d); garder(); ouvrirDossiers(); }; m.onclick = () => saisir('Renommer le dossier', d.nom, (t) => { d.nom = t; garder(); ouvrirDossiers(); }); r.append(rang(d.id, DOSSIER), m, s); z.append(r); }
  if (notes.some((o) => o.sup)) z.append(rang('corbeille', CORBEILLE));
  tour.montrer('dossiers');
}

/* ---------- liste et galerie ---------- */
function vignette(o, l, h) { const c = el('canvas', 'vign'), d = 2; c.width = l * d; c.height = h * d; c.style.width = l + 'px'; c.style.height = h + 'px'; const x = c.getContext('2d'); let a = 1e9, b = 1e9, A = 0, B = 0; for (const t of o.d) for (let i = 0; i < t.p.length; i += 2) { a = Math.min(a, t.p[i]); A = Math.max(A, t.p[i]); b = Math.min(b, t.p[i + 1]); B = Math.max(B, t.p[i + 1]); } const e = Math.min((l - 10) / (A - a + 10), (h - 10) / (B - b + 10), 0.6); x.setTransform(d * e, 0, 0, d * e, d * (l / 2 - e * (a + A) / 2), d * (h / 2 - e * (b + B) / 2)); o.d.forEach((t) => tracer(x, t)); return c; }
export function lister() {
  const z = $('nl-liste'); z.replaceChildren(); z.classList.toggle('galerie', vue.galerie); $('nl-titre').textContent = $('nl-petit').textContent = nomDossier(dos); $('nl-neuve').hidden = dos === 'corbeille';
  const q = filtre.trim().toLowerCase(), v = notes.filter((o) => (q ? !o.sup : dans(o, dos)) && (!q || o.l.some((a) => a.x.toLowerCase().includes(q)))).sort((a, b) => !!b.epingle - !!a.epingle || (vue.tri === 'titre' ? titreDe(a).localeCompare(titreDe(b), 'fr') : b.m - a.m));
  let g = null, bloc;
  for (const o of v) {
    const G = q ? 'Résultats' : groupe(o); if (G !== g) { g = G; if (G) z.append(el('h2', '', G)); bloc = el('div', 'nl-bloc'); z.append(bloc); }
    const b = el('button', 'nl-note'), s = o.l.filter((a) => a.x.trim())[1]?.x || (o.d.length ? 'Dessin' : 'Aucun texte supplémentaire'); b.classList.toggle('choisie', o === n); b.onclick = () => ouvrir(o);
    if (vue.galerie) { const c = el('div', 'carton'); if (o.d.length) c.append(vignette(o, 96, 104)); else c.textContent = o.l.map((a) => a.x).join('\n').slice(0, 160); b.append(c, el('b', '', titreDe(o)), el('span', 'nl-ap', court(o.m))); bloc.append(b); continue; }
    const t = el('div', 'nl-t'), p = el('span', 'nl-ap'); p.append(el('time', '', court(o.m)), ` ${s}`); t.append(el('b', '', titreDe(o)), p); if (dos === '*' || q) { const f = el('span', 'nl-dos'); f.innerHTML = DOSSIER; f.append(nomDossier(o.f || '')); t.append(f); } b.append(t); if (o.d.length) b.append(vignette(o, 46, 46));
    const r = el('div', 'nl-rang'), x = el('button', 'nl-suppr', 'Supprimer'), d = el('button', 'nl-suppr gris', o.sup ? 'Récupérer' : 'Déplacer');
    x.onclick = () => supprimer(o); d.onclick = () => (o.sup ? recuperer(o) : deplacer(o)); r.append(b, d, x); bloc.append(r);
  }
  if (!v.length) z.append(el('p', 'nl-rien', q ? 'Aucun résultat' : 'Aucune note'));
  $('nl-compte').textContent = v.length ? `${v.length} note${v.length > 1 ? 's' : ''}` : '';
}
function supprimer(o) { if (o.sup || vide(o)) notes = notes.filter((a) => a !== o); else o.sup = Date.now(); if (o === n) fermer(); garder(); lister(); }
function recuperer(o) { delete o.sup; if (o === n) ouvrir(o); garder(); lister(); }
function deplacer(o) { feuille([['', 'Notes'], ...dossiers.map((d) => [d.id, d.nom])].map(([id, nom]) => [nom + ((o.f || '') === id ? ' ✓' : ''), () => { o.f = id; garder(); lister(); }]).concat([['Nouveau dossier…', () => nouveauDossier((id) => { o.f = id; garder(); lister(); })]])); }
const nouveauDossier = (f) => saisir('Nouveau dossier', '', (nom) => { const id = 'd' + Date.now(); dossiers.push({ id, nom }); garder(); f(id); });

/* ---------- texte ---------- */
const NET = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', S: 's', STRIKE: 's', DEL: 's' };
/** Copie propre d'une ligne : seuls gras, italique, souligné et barré survivent. */
function net(src, dst) { for (const c of src.childNodes) { if (c.nodeType === 3) dst.append(c.data); else if (c.nodeType === 1) { const t = NET[c.tagName]; if (t) { const e = el(t); net(c, e); dst.append(e); } else net(c, dst); } } return dst; }
function ligne(a) {
  const d = el('div', a.k === 'fait' ? 'tache fait' : a.k);
  if (a.k === 'photo') { d.contentEditable = 'false'; d.dataset.photo = a.i; const m = el('img'); m.alt = 'Photo'; d.append(m); photo(a.i).then((b) => { if (b) m.src = b; }).catch(() => {}); m.onload = ajuster; d.onclick = () => !n.sup && feuille([['Supprimer la photo', () => { d.remove(); relire(); ajuster(); }, 'rouge']]); return d; }
  if (a.h) net(new DOMParser().parseFromString(a.h, 'text/html').body, d); else if (a.x) d.textContent = a.x;
  if (!d.textContent) d.append(el('br')); return d;
}
function relire() {
  n.l = [...$('ne-texte').children].map((e) => { if (e.dataset.photo) return { x: '', k: 'photo', i: e.dataset.photo }; const k = e.classList.contains('fait') ? 'fait' : STYLES.find((s) => e.classList.contains(s)) || '', c = net(e, el('div')), a = { x: c.textContent.replace(/\u00a0/g, ' '), k }; if (c.firstElementChild) a.h = c.innerHTML; return a; });
  n.m = Date.now(); garder(); if (tour.large()) lister();
}
const court2 = () => new Date(n.m).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) + ' à ' + heure(n.m);
const dater = () => { $('ne-date').textContent = court2() + (tour.voit() ? '.' : ''); };
export const rafraichirDate = () => n && dater();

function ouvrir(o, neuve) {
  if (n && n !== o) lacher(); n = o; passe = []; futur = []; const N = $('note'); N.classList.remove('aucune'); N.dataset.papier = o.papier || ''; N.classList.toggle('jetee', !!o.sup);
  $('ne-texte').replaceChildren(...(o.l.length ? o.l : [{ x: '', k: 'titre' }]).map(ligne)); $('ne-dos').textContent = nomDossier(dos); dater(); dessinMode(false); if (tour.large()) lister(); tour.montrer('note'); $('ne-page').scrollTop = 0; ajuster(); if (neuve) { $('ne-texte').focus(); placer($('ne-texte').firstChild); }
}
const placer = (d) => { const s = getSelection(); s.selectAllChildren(d); s.collapseToEnd(); };
/** Quitte la note en cours : arrête le tour, jette une note restée vide. */
function lacher() { tour.arreter(); dessinMode(false); if (n && vide(n)) { const v = n; notes = notes.filter((a) => a !== v); garder(); } n = null; $('ne-texte').blur(); }
function fermer() { if (n) lacher(); $('ne-texte').replaceChildren(); $('note').classList.add('aucune'); if (!tour.large()) tour.montrer('notes'); }
const quitter = () => { fermer(); lister(); };
const nouvelle = () => { if (n) lacher(); if (dos === 'corbeille') dos = ''; const o = { id: String(Date.now()), m: Date.now(), f: dos === '*' ? '' : dos, l: [], d: [] }; notes.unshift(o); ouvrir(o, true); };
/** À l'arrivée en grand écran : une note est toujours affichée. */
export function garnir() { if (tour.large() && !n) { const v = notes.filter((o) => dans(o, dos)).sort((a, b) => b.m - a.m)[0]; if (v) ouvrir(v); else $('note').classList.add('aucune'); } }

function lignesChoisies() { const T = $('ne-texte'), s = getSelection(); if (!s.rangeCount || !T.contains(s.anchorNode)) return [T.lastElementChild].filter(Boolean); const r = s.getRangeAt(0); return [...T.children].filter((d) => !d.dataset.photo && r.intersectsNode(d)); }
function styler(k) { const L = lignesChoisies(), deja = k && L.every((d) => d.classList.contains(k)); for (const d of L) { d.classList.remove(...STYLES); if (k && !deja) d.classList.add(k); } relire(); etatFormat(); ajuster(); }
function etatFormat() { if ($('ne-format').hidden) return; const d = lignesChoisies()[0]; document.querySelectorAll('[data-style]').forEach((b) => { const k = b.dataset.style; b.setAttribute('aria-pressed', !!d && (k ? d.classList.contains(k) : !STYLES.some((s) => d.classList.contains(s)))); }); document.querySelectorAll('[data-cmd]').forEach((b) => b.setAttribute('aria-pressed', document.queryCommandState(b.dataset.cmd))); }

/* ---------- dessin ---------- */
const toile = $('ne-toile'), X = toile.getContext('2d'); let ech = 1;
function ajuster() {
  if (!n || !toile.isConnected) return; const P = $('ne-page'), F = $('ne-feuille'); ech = F.clientWidth / 390; let bas = 0; for (const t of n.d) for (let i = 1; i < t.p.length; i += 2) bas = Math.max(bas, t.p[i]);
  F.style.minHeight = Math.max(P.clientHeight, bas * ech + 160) + 'px'; const d = Math.min(devicePixelRatio || 1, 3), L = F.clientWidth, H = F.offsetHeight; toile.width = L * d; toile.height = H * d; toile.style.height = H + 'px'; X.setTransform(d * ech, 0, 0, d * ech, 0, 0); peindre();
}
function peindre() { if (!n) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, toile.width, toile.height); X.restore(); n.d.forEach((t) => tracer(X, t)); if (trait?.p) tracer(X, trait); }
function tracer(x, t) {
  const p = t.p; x.lineCap = x.lineJoin = 'round'; x.lineWidth = t.w; x.globalAlpha = (OUTILS[t.o] || [0, 1])[1]; x.strokeStyle = t.c === 'encre' ? getComputedStyle($('note')).color : t.c;
  x.beginPath(); x.moveTo(p[0], p[1]); if (p.length < 5) x.lineTo(p[p.length - 2] + 0.01, p[p.length - 1]);
  for (let i = 2; i < p.length - 2; i += 2) x.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
  if (p.length > 4) x.lineTo(p[p.length - 2], p[p.length - 1]); x.stroke(); x.globalAlpha = 1;
}
function changer(d) { passe.push(n.d); futur = []; n.d = d; n.m = Date.now(); garder(); boutons(); peindre(); }
const boutons = () => { const D = $('note').classList.contains('dessine'); $('ne-annuler').disabled = D && !passe.length; $('ne-retablir').disabled = D && !futur.length; };
function pas(de, vers) { if (!de.length) return; vers.push(n.d); n.d = de.pop(); garder(); boutons(); peindre(); }
function dessinMode(oui) { const N = $('note'); N.classList.toggle('dessine', oui); $('ne-format').hidden = $('nd-taille').hidden = true; if (oui) $('ne-texte').blur(); $('ne-texte').contentEditable = String(!oui && !n?.sup); boutons(); if (!oui) trait = null; else choisir(); }
function choisir() { document.querySelectorAll('[data-outil]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.outil === outil)); $('nd-outils').style.setProperty('--c', couleur === 'encre' ? 'var(--t)' : couleur); let c = false; document.querySelectorAll('[data-couleur]').forEach((b) => { const k = b.dataset.couleur === couleur; c ||= k; b.setAttribute('aria-pressed', k); }); $('nd-roue').classList.toggle('choisi', !c); $('nd-roue').style.setProperty('--c', c ? 'transparent' : couleur); document.querySelectorAll('[data-taille]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.taille === taille[outil])); }
const ou = (e) => { const r = toile.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / ech * 10) / 10, Math.round((e.clientY - r.top) / ech * 10) / 10]; };
function gommer([x, y]) { const r = n.d.filter((t) => { for (let i = 0; i < t.p.length; i += 2) if (Math.hypot(t.p[i] - x, t.p[i + 1] - y) < 13 + t.w / 2) return false; return true; }); if (r.length !== n.d.length) { if (!trait) { trait = { gomme: 1 }; passe.push(n.d); futur = []; } n.d = r; peindre(); } }
let doigt = null;
toile.addEventListener('pointerdown', (e) => { if (doigt != null) return; doigt = e.pointerId; toile.setPointerCapture(e.pointerId); $('nd-taille').hidden = true;
  if (tour.toucher()) { trait = null; return; }          // tour armé : le geste est vrai, l'encre ne sort pas
  if (outil === 'gomme') return gommer(ou(e)); trait = { o: outil, c: couleur, w: Math.round(OUTILS[outil][0] * EPAISSEURS[taille[outil]] * 10) / 10, p: ou(e) }; peindre(); });
toile.addEventListener('pointermove', (e) => { if (e.pointerId !== doigt || tour.arme()) return; const L = e.getCoalescedEvents?.(); for (const q of L?.length ? L : [e]) { if (outil === 'gomme') gommer(ou(q)); else if (trait) { const [x, y] = ou(q), p = trait.p; if (Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) > 1.2) p.push(x, y); } } if (outil !== 'gomme' && trait) peindre(); });
const lever = (e) => { if (e.pointerId !== doigt) return; doigt = null; const t = trait; trait = null; if (!t) return; if (t.gomme) { n.m = Date.now(); garder(); boutons(); } else changer([...n.d, t]); };
toile.addEventListener('pointerup', lever); toile.addEventListener('pointercancel', lever);

/** Ajoute des traits comme s'ils venaient d'être dessinés. */
export function ajouterTraits(t) { if (!n) return; doigt = null; trait = null; changer([...n.d, ...t]); ajuster(); }
export const couleurActive = () => (outil === 'gomme' || outil === 'surligneur' ? 'encre' : couleur);
/** Première zone libre sous le texte, en unités de page. */
export function basDuTexte() { const T = $('ne-texte'), f = $('ne-feuille').getBoundingClientRect(), p = [...T.children].filter((d) => d.dataset.photo || d.textContent.trim()).pop(); return p ? Math.max(110, (p.getBoundingClientRect().bottom - f.top) / ech + 20) : 110; }
let av; export function avertir(m) { const a = $('ne-avis'); a.textContent = m; a.classList.add('vu'); clearTimeout(av); av = setTimeout(() => a.classList.remove('vu'), 4200); }

/** Appui bref ou appui long, sans menu ni sélection d'iOS. */
function appui(b, bref, long, ms) { let m = 0, fait = false;
  b.addEventListener('pointerdown', () => { fait = false; clearTimeout(m); m = setTimeout(() => { fait = true; long(); }, ms); });
  for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, () => clearTimeout(m));
  b.addEventListener('contextmenu', (e) => e.preventDefault()); b.addEventListener('click', (e) => { if (fait) { e.preventDefault(); fait = false; } else bref(); }); }

export function demarrer(branchement) {
  tour = branchement; garder(); lister();
  appui($('nl-titre'), () => {}, () => tour.panneau(), 1000);
  $('nl-cherche').oninput = (e) => { filtre = e.target.value; lister(); }; $('nl-corps').onscroll = () => $('notes').classList.toggle('defile', $('nl-corps').scrollTop > 40);
  $('nl-dossiers').onclick = ouvrirDossiers; $('nd-neuf').onclick = () => nouveauDossier(ouvrirDossiers);
  $('nl-plus').onclick = () => { const m = (f) => () => { f(); garder(); lister(); }; feuille([[vue.galerie ? 'Afficher en liste' : 'Afficher en galerie', m(() => { vue.galerie = !vue.galerie; })], [vue.tri === 'date' ? 'Trier par titre' : 'Trier par date de modification', m(() => { vue.tri = vue.tri === 'date' ? 'titre' : 'date'; })], ...(dos === 'corbeille' ? [['Tout supprimer', m(() => { fermer(); notes = notes.filter((o) => !o.sup); }), 'rouge']] : [])]); };
  $('nl-neuve').onclick = $('ne-neuve').onclick = $('nd-neuve').onclick = nouvelle; $('ne-retour').onclick = quitter; $('ne-recup').onclick = () => recuperer(n);
  $('ne-ok').onclick = () => { if ($('note').classList.contains('dessine')) { tour.arreter(); dessinMode(false); } else { $('ne-format').hidden = true; $('ne-texte').blur(); $('note').classList.remove('ecrit'); } };
  appui($('ne-stylo'), () => dessinMode(true), () => { outil = 'stylo'; dessinMode(true); tour.armer(); }, 550);

  // dessin : couleurs, épaisseurs, outils
  const C = $('nd-couleurs'); for (const [c, nom] of [...COULEURS].reverse()) { const b = el('button'); b.dataset.couleur = c; b.style.setProperty('--c', c === 'encre' ? 'var(--t)' : c); b.setAttribute('aria-label', nom); C.prepend(b); }
  for (const i of [0, 1, 2, 3, 4]) { const b = el('button'); b.dataset.taille = i; b.style.setProperty('--h', `${2 + i * 3.4}px`); b.setAttribute('aria-label', `Épaisseur ${i + 1}`); b.onclick = () => { taille[outil] = i; choisir(); $('nd-taille').hidden = true; }; $('nd-taille').append(b); }
  document.querySelectorAll('[data-outil]').forEach((b) => { b.onclick = () => { const k = b.dataset.outil; $('nd-taille').hidden = !(k === outil && k !== 'gomme' && $('nd-taille').hidden); outil = k; choisir(); }; });
  document.querySelectorAll('[data-couleur]').forEach((b) => { b.onclick = () => { couleur = b.dataset.couleur; if (outil === 'gomme') outil = 'stylo'; choisir(); }; });
  $('nd-roue').firstElementChild.oninput = (e) => { couleur = e.target.value; if (outil === 'gomme') outil = 'stylo'; choisir(); };
  $('ne-annuler').onclick = () => ($('note').classList.contains('dessine') ? pas(passe, futur) : document.execCommand('undo')); $('ne-retablir').onclick = () => ($('note').classList.contains('dessine') ? pas(futur, passe) : document.execCommand('redo'));

  // texte
  const T = $('ne-texte'); try { document.execCommand('defaultParagraphSeparator', false, 'div'); document.execCommand('styleWithCSS', false, false); } catch { /* sans effet ici */ }
  T.addEventListener('input', (e) => {
    if (!T.firstElementChild || [...T.childNodes].some((c) => c.nodeType === 3 && c.data.trim())) { const x = T.textContent; T.replaceChildren(ligne({ x, k: 'titre' })); placer(T.firstChild); }
    if (e.inputType === 'insertParagraph') { let d = getSelection().anchorNode; while (d && d.parentNode !== T) d = d.parentNode; d?.classList?.remove('titre', 'entete', 'fait'); const v = d?.previousElementSibling; if (v && !d.textContent && !v.textContent && ['tache', 'puce', 'tiret', 'num'].some((k) => v.classList.contains(k))) { v.classList.remove(...STYLES); d.remove(); placer(v); } }
    relire(); ajuster(); });
  T.addEventListener('paste', (e) => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
  T.addEventListener('click', (e) => { const d = e.target.closest?.('.tache'); if (d && !n.sup && e.clientX < d.getBoundingClientRect().left + 34) { d.classList.toggle('fait'); relire(); } });
  T.addEventListener('focus', () => $('note').classList.add('ecrit')); T.addEventListener('blur', () => { if ($('ne-format').hidden) $('note').classList.remove('ecrit'); }); document.addEventListener('selectionchange', () => n && etatFormat());
  // la barre ne doit pas fermer le clavier
  for (const i of ['ne-coche', 'ne-aa', 'ne-format', 'ne-annuler', 'ne-retablir']) $(i).addEventListener('pointerdown', (e) => e.preventDefault()), $(i).addEventListener('mousedown', (e) => e.preventDefault());
  $('ne-coche').onclick = () => { if (lignesChoisies()[0] === T.firstElementChild && T.firstElementChild.classList.contains('titre')) { const d = ligne({ x: '', k: '' }); T.firstElementChild.after(d); T.focus(); placer(d); } styler('tache'); };
  $('ne-aa').onclick = () => { $('ne-format').hidden = !$('ne-format').hidden; if (!$('ne-format').hidden && document.activeElement !== T) { T.focus(); placer(T.lastElementChild); } etatFormat(); };
  document.querySelectorAll('[data-style]').forEach((b) => { b.onclick = () => styler(b.dataset.style); });
  document.querySelectorAll('[data-cmd]').forEach((b) => { b.onclick = () => { document.execCommand(b.dataset.cmd); relire(); etatFormat(); }; });
  $('ne-photo').onchange = async (e) => {
    const f = e.target.files[0], o = n; e.target.value = ''; if (!f) return; const m = new Image(); m.src = URL.createObjectURL(f);
    try { await m.decode(); const k = Math.min(1, 1400 / Math.max(m.naturalWidth, m.naturalHeight)), c = el('canvas'); c.width = m.naturalWidth * k; c.height = m.naturalHeight * k; c.getContext('2d').drawImage(m, 0, 0, c.width, c.height); const i = 'p' + Date.now(); await photo(i, c.toDataURL('image/jpeg', 0.8)); if (n !== o) return; T.append(ligne({ k: 'photo', i, x: '' }), ligne({ x: '', k: '' })); relire(); ajuster(); }
    catch { avertir('Cette photo ne peut pas être ajoutée.'); } finally { URL.revokeObjectURL(m.src); }
  };
  $('ne-partager').hidden = !navigator.share; $('ne-partager').onclick = () => navigator.share({ title: titreDe(n), text: n.l.map((a) => a.x).join('\n') || titreDe(n) }).catch(() => {});
  $('ne-plus').onclick = () => { const o = n, P = [['', 'Page blanche'], ['lignes', 'Lignes'], ['grille', 'Quadrillage']]; if (o.sup) return feuille([['Récupérer la note', () => recuperer(o)], ['Supprimer définitivement', () => supprimer(o), 'rouge']]);
    feuille([[o.epingle ? 'Désépingler' : 'Épingler la note', () => { o.epingle = !o.epingle; garder(); lister(); }], ['Déplacer la note', () => deplacer(o)], ['Lignes et quadrillage', () => feuille(P.map(([k, t]) => [t + ((o.papier || '') === k ? ' ✓' : ''), () => { o.papier = k; $('note').dataset.papier = k; garder(); }]))], ['Supprimer la note', () => supprimer(o), 'rouge']]); };

  // clavier d'iOS : la note se réduit à la partie visible, la barre reste au-dessus des touches
  const V = window.visualViewport, caler = () => { const k = innerHeight - V.height > 120, N = $('note'); N.classList.toggle('clavier', k); N.style.height = k ? V.height + 'px' : ''; N.style.bottom = k ? 'auto' : ''; N.style.top = k ? V.offsetTop + 'px' : ''; };
  if (V) { V.addEventListener('resize', caler); V.addEventListener('scroll', caler); }
  addEventListener('resize', ajuster); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { lister(); peindre(); });
}
