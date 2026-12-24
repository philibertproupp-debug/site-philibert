/* Mise en cache complète : l'application s'ouvre sans connexion.
 * À chaque modification d'un fichier, changer VERSION. */
const VERSION = 'cmp-3.1.0';
const FICHIERS = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'css/notes.css', 'fonts/instrument-sans.woff2', 'fonts/bodoni.woff2',
  'js/app.js', 'js/notes.js', 'js/ecriture.js', 'js/boucle.js', 'js/camera.js', 'js/cartes.js', 'js/decision.js', 'js/labo.js', 'js/moteur.js', 'js/ouvrier.js', 'js/reglages.js', 'js/voix.js',
  'moteur/vision.wasm', 'moteur/poids.bin', 'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const vieux = (await caches.keys()).filter((n) => n.startsWith('cmp-') && n !== VERSION);
  await Promise.all(vieux.map((n) => caches.delete(n))); await self.clients.claim();
  // une page ouverte avec l'ancienne version est rechargée une fois
  if (vieux.length) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
