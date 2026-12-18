/* =========================================================
   PHILIBERT LE MAGICIEN — animations & interactions
   Le contenu (photos, vidéos, références…) se gère dans contenu.js
   L'en-tête et le pied de page se gèrent dans layout.js
   ========================================================= */
(function () {
  'use strict';

  /* Pied de page commun (layout.js) */
  if (window.SITE && window.SITE.renderFooter) window.SITE.renderFooter(document.currentScript);

  /* ---------- Outils ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasIO = 'IntersectionObserver' in window;
  const EASE = 'cubic-bezier(.16,1,.3,1)';
  const SUITS = ['♠', '♥', '♦', '♣'];
  const VS = '︎'; // force l'affichage « texte » des symboles (pas d'emoji)
  const D = reduce ? 0.01 : 1;
  const C = window.CONTENU || {};
  const params = new URLSearchParams(window.location.search);
  const telHref = (window.SITE && window.SITE.telHref) || '';

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let dirty = true;

  /* =========================================================
     0. Contenu (contenu.js)
     ========================================================= */
  const ICONS = {
    photo: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
    video: '<rect x="2" y="5" width="15" height="14" rx="2"/><path d="m17 10 5-3v10l-5-3"/>',
    portrait: '<circle cx="12" cy="8" r="4.5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  };
  const CATS = { entreprise: 'Entreprise', prive: 'Privé', closeup: 'Close-up', mentalisme: 'Mentalisme', pickpocket: 'Pickpocket', hypnose: 'Hypnose', reactions: 'Réactions' };

  function phHTML(kind, label) {
    const x = (20 + Math.random() * 60).toFixed(0);
    const y = (15 + Math.random() * 40).toFixed(0);
    return '<div class="ph ph--' + kind + '" style="--phx:' + x + '%;--phy:' + y + '%">' +
      '<svg class="ph__icon" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[kind] || ICONS.photo) + '</svg>' +
      (label ? '<span class="ph__label">' + esc(label) + '</span>' : '') + '</div>';
  }
  /* v : 'image.jpg'  ou  { image|src, video, alt, cadrage }
     cadrage : partie de la photo à garder visible ('50% 30%' = centre, un peu vers le haut) */
  function mediaHTML(v, kind, label) {
    let img = '', vid = '', alt = label || '', pos = '';
    if (typeof v === 'string') img = v;
    else if (v) { img = v.image || v.src || v.photo || ''; vid = v.video || ''; alt = v.alt || alt; pos = v.cadrage || ''; }
    const style = pos ? ' style="object-position:' + esc(pos) + '"' : '';
    if (vid) return '<video src="' + esc(vid) + '"' + (img ? ' poster="' + esc(img) + '"' : '') + style + ' autoplay muted loop playsinline preload="metadata" aria-hidden="true"></video>';
    if (img) return '<img src="' + esc(img) + '" alt="' + esc(alt) + '"' + style + ' loading="lazy" decoding="async" data-ph-kind="' + kind + '" data-ph-label="' + esc(label || '') + '">';
    return phHTML(kind, label);
  }

  /* Image introuvable → emplacement élégant à la place */
  document.addEventListener('error', (e) => {
    const t = e.target;
    if (!t || t.tagName !== 'IMG' || t.classList.contains('brand__logo') || t.classList.contains('ref__logo') || t.closest('.ref-chip')) return;
    const w = document.createElement('div');
    w.innerHTML = phHTML(t.dataset.phKind || (t.closest('.vplayer, .vthumb, .home-video') ? 'video' : 'photo'), t.dataset.phLabel || '');
    t.replaceWith(w.firstElementChild);
  }, true);

  /* Emplacements simples */
  $$('[data-slot]').forEach((el) => {
    let v = C;
    el.dataset.slot.split('.').forEach((k) => { v = v && v[k]; });
    el.innerHTML = mediaHTML(v, el.dataset.kind || 'photo', el.dataset.label);
  });

  /* Teaser YouTube (contenu.js › teaser) */
  const ytId = (s) => {
    if (!s) return '';
    const m = String(s).match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/);
    return m ? m[1] : (/^[\w-]{11}$/.test(String(s).trim()) ? String(s).trim() : '');
  };
  const TZ = C.teaser || {};
  const teaserId = ytId(TZ.youtube);
  /* Consentement cookies (layout.js) : YouTube et statistiques seulement après accord */
  const CONSENT = (window.SITE && window.SITE.consent) || null;
  const consentOK = (cat) => !CONSENT || !CONSENT.needed || CONSENT.granted(cat);
  const track = (name, p) => { if (window.SITE && window.SITE.track) window.SITE.track(name, p); };
  /* Provenance de la visite (pour le CRM) : gardée le temps de la visite, seulement avec l'accord « statistiques » */
  try {
    if (CONSENT && CONSENT.granted('stats') && !sessionStorage.getItem('pm-source')) {
      const ref = document.referrer ? new URL(document.referrer).hostname : '';
      const s = params.get('utm_source') || (ref && ref !== window.location.hostname ? ref : 'accès direct');
      sessionStorage.setItem('pm-source', s);
    }
  } catch (err) { /* stockage indisponible */ }
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  const isHttp = /^https?:$/.test(window.location.protocol);

  /* Charge l'API YouTube une seule fois */
  let ytApi = null;
  function loadYT() {
    if (ytApi) return ytApi;
    ytApi = new Promise((res, rej) => {
      if (window.YT && window.YT.Player) { res(window.YT); return; }
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (prev) prev(); res(window.YT); };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      s.onerror = rej;
      document.head.appendChild(s);
    });
    return ytApi;
  }

  /* Fond d'accueil : le teaser tourne en boucle, sans le son, par-dessus la photo.
     Il n'apparaît (en fondu) qu'une fois la lecture lancée : sinon, la photo reste. */
  function heroTeaser(box, heroEl) {
    if (!teaserId || TZ.enFond === false || reduce || saveData) return;
    const debut = Math.max(0, parseInt(TZ.debut, 10) || 0);
    const fin = Math.max(0, parseInt(TZ.fin, 10) || 0);
    const wrap = document.createElement('div');
    wrap.className = 'hero__yt';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = '<div></div>';
    box.appendChild(wrap);
    const fit = () => {
      const w = box.clientWidth, h = box.clientHeight;
      /* « cover » en 16/9, un peu agrandi pour masquer le cadre de YouTube */
      const W = Math.max(w, h * 16 / 9) * 1.16;
      wrap.style.setProperty('--yw', Math.round(W) + 'px');
      wrap.style.setProperty('--yh', Math.round(W * 9 / 16) + 'px');
    };
    fit();
    window.addEventListener('resize', fit);
    let player = null;
    const vars = { autoplay: 1, mute: 1, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, modestbranding: 1, playsinline: 1, rel: 0, start: debut };
    if (fin > debut) vars.end = fin; else { vars.loop = 1; vars.playlist = teaserId; }
    if (isHttp) vars.origin = window.location.origin;
    loadYT().then((YT) => {
      player = new YT.Player(wrap.firstElementChild, {
        host: 'https://www.youtube-nocookie.com',
        videoId: teaserId,
        playerVars: vars,
        events: {
          onReady: (e) => { e.target.mute(); e.target.playVideo(); },
          onStateChange: (e) => {
            if (e.data === 1) { wrap.classList.add('is-playing'); if (heroEl) heroEl.classList.add('has-video'); }
            if (e.data === 0) { e.target.seekTo(debut, true); e.target.playVideo(); }
          },
          onError: () => { wrap.remove(); if (heroEl) heroEl.classList.remove('has-video'); },
        },
      });
    }).catch(() => wrap.remove());
    /* En pause quand l'accueil n'est plus à l'écran : rien ne tourne pour rien */
    if (hasIO) new IntersectionObserver(([en]) => {
      if (!player || !player.playVideo) return;
      try { if (en.isIntersecting) player.playVideo(); else player.pauseVideo(); } catch (err) { /* lecteur pas prêt */ }
    }).observe(box);
  }

  /* Accueil : grande photo plein écran (version ordinateur + version téléphone).
     Les fichiers sont testés avant affichage : s'ils sont absents, le fond animé reste. */
  const heroMedia = $('[data-hero-media]');
  if (heroMedia) {
    const a = C.accueil || {};
    const heroEl = heroMedia.closest('.hero');
    const placeholder = $('[data-hero-placeholder]');
    const probe = (src) => new Promise((res) => {
      if (!src) { res(null); return; }
      const im = new Image();
      im.onload = () => res(src);
      im.onerror = () => res(null);
      im.src = src;
    });
    /* Le teaser se charge une fois la page prête, pour ne pas ralentir l'arrivée,
       et seulement si le visiteur a accepté les vidéos YouTube (bannière cookies) */
    if (!a.video && teaserId) {
      let started = false;
      const start = () => { if (started || !consentOK('videos')) return; started = true; setTimeout(() => heroTeaser(heroMedia, heroEl), 400); };
      if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
      if (CONSENT) CONSENT.onChange(() => { if (document.readyState === 'complete') start(); });
    }
    /* Sur téléphone (écran vertical), la vidéo horizontale serait trop rognée : la photo mobile la remplace */
    const heroVideo = a.video && !window.matchMedia('(max-width: 720px)').matches ? a.video : '';
    Promise.all([probe(a.image), probe(a.imageMobile)]).then(([desk, mob]) => {
      const d = desk || mob;
      const m = mob || desk;
      if (!d && !heroVideo) return;
      const html = heroVideo
        ? '<video class="hero__photo" src="' + esc(heroVideo) + '"' + (d ? ' poster="' + esc(d) + '"' : '') + ' autoplay muted loop playsinline aria-hidden="true"></video>'
        : '<picture class="hero__photo"><source media="(max-width: 720px)" srcset="' + esc(m) + '"><img src="' + esc(d) + '" alt="" decoding="async"></picture>';
      const yt = $('.hero__yt', heroMedia);
      if (yt) yt.insertAdjacentHTML('beforebegin', html); else heroMedia.insertAdjacentHTML('beforeend', html);
      heroMedia.style.setProperty('--pos', a.cadrage || 'center');
      heroMedia.style.setProperty('--pos-m', a.cadrageMobile || a.cadrage || 'center');
      if (heroEl) heroEl.classList.add('has-photo');
      if (placeholder) placeholder.remove();
      const v = $('video', heroMedia);
      if (v && reduce) { v.removeAttribute('autoplay'); try { v.pause(); } catch (e) { /* rien */ } }
    });
  }
  if (reduce) $$('video[autoplay]').forEach((v) => { v.removeAttribute('autoplay'); try { v.pause(); } catch (e) { /* rien */ } });

  /* Coordonnées */
  const contactC = C.contact || {};
  $$('[data-tel]').forEach((a) => { if (telHref) a.href = telHref; });
  $$('[data-tel-text]').forEach((s) => { if (contactC.telephone) s.textContent = contactC.telephone; });
  $$('[data-mail]').forEach((a) => { if (contactC.email) a.href = 'mailto:' + contactC.email; });
  $$('[data-mail-text]').forEach((s) => { if (contactC.email) s.textContent = contactC.email; });
  /* Zones d'intervention : chaque zone mène à sa page dédiée */
  $$('[data-zones]').forEach((ul) => {
    ul.innerHTML = (C.zones || []).map((z) => {
      const nom = typeof z === 'string' ? z : z.nom;
      if (!z.page) return '<li><span>' + esc(nom) + '</span></li>';
      const cur = window.location.pathname.split('/').pop() === z.page;
      return '<li><a href="' + esc(z.page) + '"' + (cur ? ' class="is-current" aria-current="page"' : '') + '>' + esc(nom) + '</a></li>';
    }).join('');
  });

  /* Chiffres clés (réels uniquement) — data-stats="annees,evenements,vues,google,objets,jamais" */
  const CH = C.chiffres || {};
  const googleUrl = C.avisGoogle || '';
  const reviewUrl = C.laisserAvis || '';
  const CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
  const isNum = (v) => typeof v === 'number' && !isNaN(v);
  const STATS = {
    annees: () => CH.annees ? '<p class="stat__num"><span data-count="' + CH.annees + '">' + CH.annees + '</span><small>&nbsp;ans</small></p><p class="stat__label">d’expérience</p>' : '',
    evenements: () => CH.evenements ? '<p class="stat__num"><span data-count="' + CH.evenements + '">' + CH.evenements + '</span><small>+</small></p><p class="stat__label">événements animés</p>' : '',
    vues: () => CH.vues ? '<p class="stat__num"><span data-count="' + CH.vues + '" data-compact="1">' + CH.vues + '</span><small>+</small></p><p class="stat__label">vues sur les réseaux sociaux</p>' : '',
    objets: () => CH.objetsSubtilises ? '<p class="stat__num"><span data-count="' + CH.objetsSubtilises + '">' + CH.objetsSubtilises + '</span><small>+</small></p><p class="stat__label">objets subtilisés… et tous rendus</p>' : '',
    jamais: () => isNum(CH.objetsNonRendus) ? '<p class="stat__num"><span data-count="' + CH.objetsNonRendus + '" data-from="100">' + CH.objetsNonRendus + '</span></p><p class="stat__label">objet jamais rendu</p>' : '',
    google: () => CH.noteGoogle ? '<p class="stat__num"><span data-count="' + CH.noteGoogle + '">' + CH.noteGoogle + '</span>' +
      '<small class="stat__stars" aria-hidden="true">' + '★'.repeat(Math.round(CH.noteGoogle)) + '</small></p>' +
      '<p class="stat__label">étoiles sur Google' +
      (googleUrl ? ' <a class="link-arrow" href="' + esc(googleUrl) + '" target="_blank" rel="noopener">Voir les avis' + CHEV + '</a>' : '') +
      (reviewUrl ? ' <a class="link-arrow" href="' + esc(reviewUrl) + '" target="_blank" rel="noopener">Laisser un avis' + CHEV + '</a>' : '') + '</p>' : '',
  };
  /* Chiffres insolites (contenu.js › insolites) : « insolites » dans data-stats les affiche tous */
  const funStat = (s) => (s && isNum(s.nombre) && s.texte)
    ? '<p class="stat__num">' + (s.avant ? '<small>' + esc(s.avant) + '</small>' : '') + '<span data-count="' + s.nombre + '">' + s.nombre + '</span>' +
      (s.apres ? '<small>' + esc(s.apres) + '</small>' : '') + '</p><p class="stat__label">' + esc(s.texte) + '</p>'
    : '';
  $$('[data-stats]').forEach((box) => {
    const keys = (box.dataset.stats || 'annees,evenements,vues,google').split(',').map((k) => k.trim());
    box.innerHTML = keys.map((k) => {
      if (k === 'insolites') return (C.insolites || []).map((s) => { const h = funStat(s); return h ? '<div class="stat stat--fun" data-reveal>' + h + '</div>' : ''; }).join('');
      const html = STATS[k] ? STATS[k]() : '';
      return html ? '<div class="stat' + (k === 'google' ? ' stat--google' : '') + '" data-reveal>' + html + '</div>' : '';
    }).join('');
    if (!$('.stat', box)) { const sec = box.closest('[data-stats-section]'); (sec || box).remove(); return; }
    $$('.stat', box).forEach((s, i) => s.style.setProperty('--d', (i * 0.1).toFixed(2) + 's'));
  });

  /* Page cookies : rappel du choix actuel */
  $$('[data-consent-state]').forEach((p) => {
    if (!CONSENT || !CONSENT.needed) { p.textContent = 'Actuellement, ce site fonctionne sans service soumis à votre accord.'; return; }
    const show = () => {
      if (!CONSENT.chosen()) { p.textContent = 'Votre choix reste à faire.'; return; }
      const parts = [];
      if (CONSENT.services.stats) parts.push('mesure d’audience ' + (CONSENT.granted('stats') ? 'acceptée' : 'refusée'));
      if (CONSENT.services.videos) parts.push('vidéo YouTube ' + (CONSENT.granted('videos') ? 'acceptée' : 'refusée'));
      p.textContent = 'Votre choix actuel : ' + parts.join(', ') + '.';
    };
    show();
    CONSENT.onChange(show);
  });

  /* Accueil : note Google bien visible dans le haut de page */
  $$('[data-hero-rating]').forEach((a) => {
    if (!CH.noteGoogle) { a.remove(); return; }
    const note = String(CH.noteGoogle).replace('.', ',');
    a.innerHTML = '<span class="hero-rating__stars" aria-hidden="true">' + '★'.repeat(Math.round(CH.noteGoogle)) + '</span>' +
      '<span><b>' + note + '/5</b> sur Google' + (CH.nombreAvis ? ' · ' + CH.nombreAvis + ' avis' : '') + '</span>';
    a.setAttribute('aria-label', 'Note de ' + note + ' sur 5 sur Google' + (CH.nombreAvis ? ', ' + CH.nombreAvis + ' avis' : '') + ' : lire les avis');
    if (googleUrl && !$('#temoignages')) { a.href = googleUrl; a.target = '_blank'; a.rel = 'noopener'; }
    a.hidden = false;
  });

  /* Liens « Tous les avis » / « Laisser un avis » (masqués si le lien est vide) */
  $$('[data-google-all]').forEach((a) => { if (googleUrl) a.href = googleUrl; else a.remove(); });
  $$('[data-google-write]').forEach((a) => { if (reviewUrl) a.href = reviewUrl; else a.remove(); });

  /* Bouton « Laisser un avis » (affiché seulement si le lien existe) */
  $$('[data-review]').forEach((el) => {
    if (!reviewUrl) { el.remove(); return; }
    el.hidden = false;
    $$('a[data-review-link]', el).forEach((a) => { a.href = reviewUrl; });
  });

  /* Réseaux sociaux */
  const RES = C.reseaux || {};
  const RES_NAMES = { instagram: 'Instagram', linkedin: 'LinkedIn', facebook: 'Facebook', youtube: 'YouTube', tiktok: 'TikTok' };
  $$('[data-socials]').forEach((box) => {
    const html = Object.keys(RES_NAMES).filter((k) => RES[k]).map((k) =>
      '<a class="social" href="' + esc(RES[k]) + '" target="_blank" rel="noopener">' + RES_NAMES[k] + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg></a>').join('');
    if (!html) { const li = box.closest('li'); (li || box).remove(); return; }
    box.innerHTML = html;
  });
  $$('[data-google]').forEach((li) => {
    if (!CH.noteGoogle) { li.remove(); return; }
    const t = $('[data-google-text]', li);
    const label = CH.noteGoogle + ' étoiles sur Google';
    if (t) t.innerHTML = (googleUrl ? '<a class="u-link" href="' + esc(googleUrl) + '" target="_blank" rel="noopener">' + label + '</a>' : esc(label)) +
      (reviewUrl ? ' · <a class="u-link" href="' + esc(reviewUrl) + '" target="_blank" rel="noopener">Laisser un avis</a>' : '');
  });

  /* Galeries */
  const galleryData = (C.galerie || []).filter(Boolean);
  function galleryItem(g, i, k, force) {
    const fmt = force || (['portrait', 'paysage', 'carre', 'grand'].indexOf(g.format) > -1 ? g.format : 'carre');
    const cat = CATS[g.categorie] || '';
    return '<figure class="gitem gitem--' + fmt + '" data-cat="' + esc(g.categorie) + '" data-index="' + i + '" data-reveal style="--d:' + ((k % 4) * 0.08).toFixed(2) + 's">' +
      '<button class="gitem__btn" type="button" aria-label="Agrandir : ' + esc(g.legende || cat) + '">' +
      '<span class="media">' + mediaHTML({ image: g.src, cadrage: g.cadrage, alt: g.legende }, 'photo', cat ? 'Photo · ' + cat : 'Photo') + '</span>' +
      '<span class="gitem__zoom" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg></span>' +
      '<span class="gitem__cap">' + (cat ? '<span class="gitem__cat">' + esc(cat) + '</span>' : '') + esc(g.legende || '') + '</span>' +
      '</button></figure>';
  }
  $$('[data-gallery]').forEach((box) => {
    const cats = box.dataset.cats ? box.dataset.cats.split(',') : null;
    const limit = parseInt(box.dataset.limit, 10) || Infinity;
    const items = galleryData.map((g, i) => ({ g, i })).filter((o) => !cats || cats.indexOf(o.g.categorie) > -1).slice(0, limit);
    if (!items.length) { box.remove(); return; }
    box.innerHTML = items.map((o, k) => galleryItem(o.g, o.i, k, box.dataset.format)).join('');
  });
  const gallery = $('#gallery');
  const filters = $('#gallery-filters');
  if (filters && gallery) {
    const used = Object.keys(CATS).filter((k) => galleryData.some((g) => g.categorie === k));
    filters.innerHTML = '<span class="chips__pill" aria-hidden="true"></span>' +
      '<button class="chip is-active" type="button" data-filter="tout" aria-pressed="true">Tout<sup>' + galleryData.length + '</sup></button>' +
      used.map((k) => '<button class="chip" type="button" data-filter="' + k + '" aria-pressed="false">' + CATS[k] + '<sup>' + galleryData.filter((g) => g.categorie === k).length + '</sup></button>').join('');
  } else if (filters) filters.remove();

  /* Teaser : boutons « Voir le teaser » et vignette de l'accueil (masqués sans lien) */
  $$('[data-teaser-open]').forEach((b) => { if (!teaserId) b.remove(); });
  $$('[data-teaser-card]').forEach((b) => {
    if (!teaserId) { const box = b.closest('.home-media'); if (box) box.classList.add('home-media--solo'); b.remove(); return; }
    b.innerHTML = '<span class="home-video__screen"><img src="https://i.ytimg.com/vi/' + teaserId + '/hqdefault.jpg" alt="" loading="lazy" decoding="async" data-ph-kind="video"></span>' +
      '<span class="vplayer__play" aria-hidden="true"><svg viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21 6 3"/></svg></span>' +
      '<span class="home-video__meta"><span class="vplayer__kicker">À la une</span><span class="home-video__title">' + esc(TZ.titre || 'Le teaser') + '</span></span>';
  });

  /* Fenêtre du teaser : le lecteur YouTube n'est chargé qu'au clic, avec le son */
  const tModal = $('#teaser-modal');
  const tFrame = $('#teaser-frame');
  let tLastFocus = null;
  function teaserPlay() {
    tFrame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + teaserId + '?autoplay=1&rel=0&modestbranding=1&playsinline=1' +
      (isHttp ? '&origin=' + encodeURIComponent(window.location.origin) : '') + '" title="' + esc(TZ.titre || 'Teaser') + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
  }
  function teaserOpen() {
    if (!tModal || !teaserId) return;
    tLastFocus = document.activeElement;
    if (consentOK('videos')) teaserPlay();
    else {
      /* Pas encore d'accord pour YouTube : on le demande, simplement */
      tFrame.innerHTML = '<div class="vmodal__ask"><img src="https://i.ytimg.com/vi/' + teaserId + '/hqdefault.jpg" alt="" aria-hidden="true">' +
        '<div><p class="vmodal__ask-title">Le teaser est hébergé sur YouTube</p>' +
        '<p>En le lançant, vous acceptez que YouTube (Google) enregistre des informations dans votre navigateur. <a href="cookies.html">En savoir plus</a></p>' +
        '<button type="button" class="btn btn--primary btn--sm" data-yt-allow>Lancer la vidéo</button></div></div>';
      const b = $('[data-yt-allow]', tFrame);
      if (b) b.addEventListener('click', () => { if (CONSENT) CONSENT.allow('videos'); teaserPlay(); });
    }
    tModal.classList.add('is-open');
    tModal.setAttribute('aria-hidden', 'false');
    root.classList.add('lb-open');
    setTimeout(() => $('.vmodal__close', tModal).focus(), 60);
  }
  function teaserClose() {
    if (!tModal || !tModal.classList.contains('is-open')) return;
    tModal.classList.remove('is-open');
    tModal.setAttribute('aria-hidden', 'true');
    root.classList.remove('lb-open');
    setTimeout(() => { tFrame.innerHTML = ''; }, 350); // coupe le son
    if (tLastFocus && tLastFocus.focus) tLastFocus.focus({ preventScroll: true });
  }
  if (tModal) {
    $$('[data-close]', tModal).forEach((b) => b.addEventListener('click', teaserClose));
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') teaserClose(); });
  }
  $$('[data-teaser-open], [data-teaser-card]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); teaserOpen(); }));

  /* Références */
  const refs = (C.references || []).filter((r) => r && r.nom && r.publier !== false);
  $$('[data-refs]').forEach((box) => {
    box.innerHTML = refs.map((r, k) => {
      const tag = r.lien ? 'a' : 'div';
      const attrs = r.lien ? ' href="' + esc(r.lien) + '" target="_blank" rel="noopener"' : '';
      return '<' + tag + ' class="ref' + (r.lien ? ' ref--link' : '') + (r.logo ? ' has-logo' : '') + '"' + attrs + ' style="--k:' + k + '">' +
        (r.logo ? '<img class="ref__logo" src="' + esc(r.logo) + '" alt="' + esc(r.nom) + '" loading="lazy" decoding="async">' : '') +
        '<span class="ref__name">' + esc(r.nom) + '</span>' +
        (r.ville ? '<span class="ref__meta">' + esc(r.ville) + '</span>' : '') +
        (r.description ? '<span class="ref__desc">' + esc(r.description) + '</span>' : '') +
        (r.lien ? '<span class="ref__go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg></span>' : '') +
        '</' + tag + '>';
    }).join('');
    /* Logo introuvable → le nom reprend sa place */
    $$('.ref__logo', box).forEach((im) => im.addEventListener('error', () => { const r = im.closest('.ref'); if (r) r.classList.remove('has-logo'); im.remove(); }));
  });
  /* Bandeau défilant : logos (ou nom en lettres élégantes quand il n'y a pas de logo) */
  $$('[data-refs-rail]').forEach((rail) => {
    const track = $('.marquee__track', rail);
    if (!refs.length || !track) { rail.remove(); return; }
    const items = refs.map((r) => '<a class="ref-chip' + (r.logo ? ' ref-chip--logo' : '') + '" href="references.html" aria-label="' + esc(r.nom) + '">' +
      (r.logo ? '<img src="' + esc(r.logo) + '" alt="" decoding="async">' : '<span>' + esc(r.nom) + '</span>') + '</a>').join('');
    track.innerHTML = items;
    $$('img', track).forEach((im) => im.addEventListener('error', () => { const a = im.closest('.ref-chip'); a.classList.remove('ref-chip--logo'); a.innerHTML = '<span>' + esc(a.getAttribute('aria-label')) + '</span>'; }));
  });

  /* Témoignages (réels uniquement) */
  const tems = (C.temoignages || []).filter((t) => t && t.texte);
  const temSection = $('#temoignages');
  const quotesEl = $('#quotes');
  const dotsEl = $('#quotes-dots');
  if (quotesEl && dotsEl && tems.length) {
    if (temSection) temSection.hidden = false;
    quotesEl.innerHTML = tems.map((t, i) =>
      '<figure class="quote' + (i === 0 ? ' is-active' : '') + '"><blockquote lang="fr" translate="no">' + esc(t.texte) + '</blockquote>' +
      '<figcaption><strong>' + esc(t.nom) + '</strong>' + (t.contexte ? ' · ' + esc(t.contexte) : '') + '</figcaption></figure>').join('');
    dotsEl.innerHTML = tems.map((t, i) =>
      '<button class="quotes__dot' + (i === 0 ? ' is-active' : '') + '" type="button" role="tab" aria-selected="' + (i === 0) + '" aria-label="Témoignage ' + (i + 1) + '"><span></span></button>').join('');
    if (tems.length < 2) { const nav = $('.quotes__nav'); if (nav) nav.remove(); }
  } else if (temSection) temSection.remove();

  /* Rencontres (uniquement autorisées) */
  const renc = (C.rencontres || []).filter((r) => r && r.nom && r.autorise === true);
  const rencSection = $('#rencontres');
  if (rencSection) {
    const box = $('[data-rencontres]', rencSection);
    if (renc.length && box) {
      rencSection.hidden = false;
      box.innerHTML = renc.map((r, k) =>
        '<figure class="rencontre" data-reveal style="--d:' + (k * 0.08).toFixed(2) + 's"><span class="media">' + mediaHTML(r.photo, 'portrait', r.nom) + '</span>' +
        '<figcaption><strong>' + esc(r.nom) + '</strong>' + (r.legende ? '<span>' + esc(r.legende) + '</span>' : '') + '</figcaption></figure>').join('');
    } else rencSection.remove();
  }

  /* Parcours (page À propos) */
  $$('[data-parcours]').forEach((box) => {
    const list = (C.parcours || []).filter(Boolean);
    if (!list.length) { const s = box.closest('section'); if (s) s.remove(); return; }
    box.innerHTML = list.map((p, k) =>
      '<figure class="parcours__item" data-reveal style="--d:' + (k * 0.1).toFixed(2) + 's"><span class="media">' + mediaHTML({ image: p.src, cadrage: p.cadrage, alt: p.legende }, 'photo', p.legende) + '</span>' +
      (p.legende ? '<figcaption>' + esc(p.legende) + '</figcaption>' : '') + '</figure>').join('');
  });

  /* =========================================================
     1. Découpage du texte (mots / lettres)
     ========================================================= */
  function splitWords(el) {
    let i = 0;
    const words = [];
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
          const parts = child.textContent.split(/([ \t\n\r]+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^[ \t\n\r]+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'word';
            const inner = document.createElement('span');
            inner.textContent = p;
            inner.style.setProperty('--i', i++);
            w.appendChild(inner);
            frag.appendChild(w);
            words.push(w);
          });
          child.parentNode.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') {
          walk(child);
        }
      });
    };
    walk(el);
    return words;
  }

  $$('[data-split]').forEach(splitWords);
  const statementEl = $('[data-words]');
  const statementWords = statementEl ? splitWords(statementEl) : [];
  $$('.quote blockquote').forEach(splitWords);

  $$('.footer__giant span').forEach((s) => {
    const text = s.textContent;
    s.textContent = '';
    Array.from(text).forEach((c, i) => {
      const ch = document.createElement('span');
      ch.className = 'ch';
      ch.textContent = c;
      ch.style.setProperty('--i', i);
      s.appendChild(ch);
    });
  });

  /* Libellés de boutons : effet de « roulement » au survol */
  $$('.btn').forEach((b) => {
    const tn = Array.from(b.childNodes).find((n) => n.nodeType === 3 && n.textContent.trim());
    if (!tn) return;
    const label = document.createElement('span');
    label.className = 'btn__label';
    const inner = document.createElement('span');
    inner.textContent = tn.textContent.trim();
    label.appendChild(inner);
    b.replaceChild(label, tn);
  });

  /* Décalages automatiques dans les groupes */
  $$('[data-stagger]').forEach((g) => {
    $$('[data-reveal]', g).forEach((el, i) => {
      if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', (i * 0.09).toFixed(2) + 's');
    });
  });

  /* =========================================================
     2. Texte brouillé (effet « décodage »)
     ========================================================= */
  const UP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' + SUITS.join('');
  const LOW = 'abcdefghijklmnopqrstuvwxyz';
  function scramble(el, duration) {
    if (reduce) return;
    const original = el.dataset.text || (el.dataset.text = el.textContent);
    const id = (el._scrId = (el._scrId || 0) + 1);
    const t0 = performance.now();
    const len = original.length;
    el._scrBusy = true;
    const tick = (now) => {
      if (el._scrId !== id) return;
      const p = clamp((now - t0) / duration, 0, 1);
      const shown = Math.floor(p * len);
      let out = '';
      for (let i = 0; i < len; i++) {
        const c = original[i];
        if (i < shown || !/[A-Za-zÀ-ÿ]/.test(c)) out += c;
        else if (c === c.toLowerCase()) out += LOW[(Math.random() * LOW.length) | 0];
        else out += UP[(Math.random() * UP.length) | 0];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(tick);
      else { el.textContent = original; el._scrBusy = false; }
    };
    requestAnimationFrame(tick);
  }
  $$('[data-scramble]').forEach((el) => {
    el.setAttribute('aria-label', el.textContent);
    el.addEventListener('mouseenter', () => { if (!el._scrBusy) scramble(el, 450); });
  });

  /* =========================================================
     3. Compteurs
     ========================================================= */
  const counters = $$('[data-count]');
  const fmtNum = (v, dec) => v.toLocaleString('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  /* Format compact : 250 k, 1 M, 1,5 M… */
  const fmtCompact = (v) => {
    if (v >= 1e6) { const m = Math.round(v / 1e5) / 10; return fmtNum(m, m % 1 ? 1 : 0) + ' M'; }
    if (v >= 1e3) return fmtNum(Math.round(v / 1e3), 0) + ' k';
    return fmtNum(Math.round(v), 0);
  };
  const fmtFor = (el) => (v) => (el.dataset.compact ? fmtCompact(v) : fmtNum(v, +(el.dataset.decimals || 0)));
  counters.forEach((el) => { el.textContent = fmtFor(el)(parseFloat(reduce ? el.dataset.count : (el.dataset.from || 0))); });

  function runCounter(el) {
    if (el._done) return;
    el._done = true;
    const to = parseFloat(el.dataset.count);
    const from = parseFloat(el.dataset.from || 0);
    const f = fmtFor(el);
    if (reduce) { el.textContent = f(to); return; }
    const dur = 2000;
    const t0 = performance.now();
    const tick = (now) => {
      const p = clamp((now - t0) / dur, 0, 1);
      const e = 1 - Math.pow(1 - p, 4);
      el.textContent = f(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* =========================================================
     4. Apparitions au scroll
     ========================================================= */
  const revealTargets = $$('[data-reveal], [data-split], .rule, .footer__giant, .eyebrow, .signature');
  function startReveals() {
    if (!hasIO) {
      revealTargets.forEach((el) => el.classList.add('is-in'));
      counters.forEach(runCounter);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        el.classList.add('is-in');
        io.unobserve(el);
        $$('[data-count]', el).forEach(runCounter);
        if (el.classList.contains('eyebrow')) setTimeout(() => scramble(el, 700), 150);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealTargets.forEach((el) => io.observe(el));
  }

  /* =========================================================
     5. Intro (une seule fois par visite), puis lancement
     ========================================================= */
  const loader = $('.loader');
  const deck = $('#deck');
  const heroCards = deck ? $$('.pc', deck) : [];
  const tStart = performance.now();
  let started = false;
  let heroVisible = true;

  function begin() {
    if (started) return;
    started = true;
    try { sessionStorage.setItem('intro-vue', '1'); } catch (e) { /* navigation privée */ }
    if (loader) {
      loader.classList.add('is-done');
      setTimeout(() => loader.remove(), 1100);
    }
    root.classList.add('is-ready');
    startReveals();
    dealHero();
  }

  function flipCard(i, dur) {
    const c = heroCards[i];
    if (!c || c.classList.contains('is-flipped')) return;
    c.classList.add('is-flipped');
    setTimeout(() => c.classList.remove('is-flipped'), dur);
  }

  function dealHero() {
    if (!deck) return;
    requestAnimationFrame(() => deck.classList.add('is-in'));
    setTimeout(() => { deck.classList.add('is-dealt'); flipCard(2, 2400); }, 1700 * D);
    if (!reduce) {
      setInterval(() => {
        if (document.hidden || !heroVisible) return;
        flipCard((Math.random() * heroCards.length) | 0, 1800);
      }, 2800);
    }
  }
  heroCards.forEach((c) => {
    c.closest('.pc-wrap').addEventListener('click', () => c.classList.toggle('is-flipped'));
  });

  if (reduce || !loader || root.classList.contains('no-intro')) {
    begin();
  } else {
    const go = () => setTimeout(begin, Math.max(0, 1250 - (performance.now() - tStart)));
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
    setTimeout(begin, 2600);
  }

  /* =========================================================
     6. Dégradé animé (canvas) — tons nuit, ardoise, champagne
     ========================================================= */
  const gradient = (function () {
    const c = $('#gradient');
    if (!c || !c.getContext) return null;
    const ctx = c.getContext('2d');
    const S = 0.2;
    let w = 0, h = 0;
    const size = () => {
      const r = c.getBoundingClientRect();
      w = c.width = Math.max(8, Math.round(r.width * S));
      h = c.height = Math.max(8, Math.round(r.height * S));
    };
    size();
    window.addEventListener('resize', size);
    const B = [
      { c: '38,55,70', x: .72, y: .3, r: .7, ax: .12, ay: .14, s: .26, p: 0, a: .95 },
      { c: '214,195,161', x: .84, y: .2, r: .36, ax: .14, ay: .16, s: .32, p: 2.1, a: .5 },
      { c: '59,74,85', x: .5, y: .66, r: .55, ax: .2, ay: .12, s: .22, p: 4.2, a: .8 },
      { c: '16,24,32', x: .96, y: .86, r: .5, ax: .1, ay: .15, s: .3, p: 1.3, a: .9 },
      { c: '184,162,124', x: .62, y: .8, r: .3, ax: .16, ay: .1, s: .28, p: 3.3, a: .38 },
      { c: '11,17,23', x: .3, y: .1, r: .42, ax: .12, ay: .1, s: .2, p: 5.1, a: .8 },
      { c: '240,237,231', x: .66, y: .42, r: .18, ax: .2, ay: .18, s: .4, p: .7, a: .22, follow: true },
    ];
    return {
      draw(t, px, py) {
        ctx.fillStyle = '#1B2833';
        ctx.fillRect(0, 0, w, h);
        const m = Math.max(w, h);
        for (const b of B) {
          let x = b.x + Math.sin(t * b.s + b.p) * b.ax;
          let y = b.y + Math.cos(t * b.s * 1.3 + b.p) * b.ay;
          if (b.follow) { x = lerp(x, px, .55); y = lerp(y, py, .55); }
          const X = x * w, Y = y * h, R = b.r * m;
          const g = ctx.createRadialGradient(X, Y, 0, X, Y, R);
          g.addColorStop(0, 'rgba(' + b.c + ',' + b.a + ')');
          g.addColorStop(.5, 'rgba(' + b.c + ',' + (b.a * .45).toFixed(3) + ')');
          g.addColorStop(1, 'rgba(' + b.c + ',0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }
      },
    };
  })();
  if (gradient) gradient.draw(0, .66, .42);

  /* =========================================================
     7. Haut de page : cartes et symboles qui suivent la souris
     ========================================================= */
  const hero = $('.hero, .page-head');
  const heroText = $('.hero__text');
  const heroVisual = $('.hero__visual');
  const floatSuits = $$('.float-suit');
  floatSuits.forEach((s) => { s._d = parseFloat(getComputedStyle(s).getPropertyValue('--fd')) || 1; });
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  if (hero && fine) {
    hero.addEventListener('pointermove', (e) => { ptr.tx = e.clientX / vw - .5; ptr.ty = e.clientY / vh - .5; });
    hero.addEventListener('pointerleave', () => { ptr.tx = 0; ptr.ty = 0; });
  }
  if (hero && hasIO) new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe(hero);
  else if (!hero) heroVisible = false;

  /* Le dégradé n'est redessiné que s'il est affiché (la photo d'accueil le cache),
     et environ 30 fois par seconde : il bouge lentement, l'œil ne voit pas la différence */
  const gradCanvas = $('#gradient');
  let gradLast = -1e9;
  let ptrIdle = false;
  let gradShown = true;
  const checkGrad = () => { gradShown = !!gradCanvas && gradCanvas.offsetParent !== null; };
  checkGrad();
  window.addEventListener('resize', checkGrad);
  function updateHeroPointer(now) {
    const moving = Math.abs(ptr.tx - ptr.x) > .0005 || Math.abs(ptr.ty - ptr.y) > .0005;
    if (moving || !ptrIdle) {
      ptr.x = lerp(ptr.x, ptr.tx, .06);
      ptr.y = lerp(ptr.y, ptr.ty, .06);
      if (deck) {
        deck.style.setProperty('--ry', (-10 + ptr.x * 26).toFixed(2) + 'deg');
        deck.style.setProperty('--rx', (6 - ptr.y * 16).toFixed(2) + 'deg');
      }
      floatSuits.forEach((s) => { s.style.translate = (ptr.x * s._d * -50).toFixed(1) + 'px ' + (ptr.y * s._d * -50).toFixed(1) + 'px'; });
      ptrIdle = !moving;
    }
    if (gradient && !reduce && now - gradLast >= 33 && gradShown && !(hero && hero.classList.contains('has-photo'))) {
      gradLast = now;
      gradient.draw(now / 1000, ptr.x + .5, ptr.y + .5);
    }
  }

  const heroMediaEl = $('.hero__media');
  function updateHeroScroll(sy) {
    if (reduce || !heroText) return;
    if (sy > vh * 1.3) return;
    /* La photo s'enfonce doucement et grossit légèrement au défilement */
    if (heroMediaEl) heroMediaEl.style.transform = 'translate3d(0,' + (sy * .3).toFixed(1) + 'px,0) scale(' + (1 + (sy / vh) * .08).toFixed(4) + ')';
    if (vw <= 980) { heroText.style.translate = ''; heroText.style.opacity = ''; return; }
    heroText.style.translate = '0 ' + (sy * .18).toFixed(1) + 'px';
    heroText.style.opacity = String(clamp(1 - sy / (vh * .85), 0, 1).toFixed(3));
  }

  /* Parallaxe douce des images ([data-parallax]) */
  const parallaxEls = $$('[data-parallax]');
  parallaxEls.forEach((el) => { el._f = parseFloat(el.dataset.parallax) || .1; });
  /* Lecture d'abord (positions), écriture ensuite : pas de recalcul forcé de la page */
  function readParallax() {
    if (reduce || !parallaxEls.length) return null;
    return parallaxEls.map((el) => el.parentElement.getBoundingClientRect());
  }
  function updateParallax(rects) {
    if (!rects) return;
    parallaxEls.forEach((el, i) => {
      const r = rects[i];
      if (r.bottom < -100 || r.top > vh + 100) return;
      el.style.translate = '0 ' + ((r.top + r.height / 2 - vh / 2) * -el._f).toFixed(1) + 'px';
    });
  }

  /* =========================================================
     8. Navigation fixe, progression, sous-menu, barre mobile
     ========================================================= */
  const nav = $('#nav');
  const bar = $('.progress span');
  const mcta = $('#mcta');
  const footerEl = $('.footer');
  let menuOpen = false;

  function updateNav(sy) { if (nav) nav.classList.toggle('is-scrolled', sy > 8); }
  function updateProgress(sy, docH) {
    if (!bar) return;
    const max = Math.max(1, docH - vh);
    bar.style.transform = 'scaleX(' + clamp(sy / max, 0, 1).toFixed(4) + ')';
  }
  function updateMcta(sy, footTop) {
    if (!mcta) return;
    mcta.classList.toggle('is-visible', vw <= 980 && sy > vh * .6 && footTop > vh * .92);
  }

  /* Pastille animée sous la puce active */
  function movePill(pill, btn) {
    if (!pill) return;
    if (!btn) { pill.style.opacity = '0'; return; }
    pill.style.opacity = '1';
    pill.style.width = btn.offsetWidth + 'px';
    pill.style.height = btn.offsetHeight + 'px';
    pill.style.transform = 'translate(' + btn.offsetLeft + 'px,' + btn.offsetTop + 'px)';
  }
  function centerChip(box, btn) {
    if (!box || !btn || box.scrollWidth <= box.clientWidth) return;
    box.scrollTo({ left: btn.offsetLeft - box.clientWidth / 2 + btn.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
  }

  /* Sous-menu de page (Prestations, Événements) */
  const subnav = $('.subnav');
  const sub = subnav ? {
    box: $('.chips', subnav),
    pill: $('.chips__pill', subnav),
    chips: $$('.chip', subnav),
    current: -2,
  } : null;
  if (sub) sub.targets = sub.chips.map((c) => $(c.getAttribute('href')));
  function readSubnav() {
    if (!sub) return -1;
    const line = (nav ? nav.offsetHeight : 76) + subnav.offsetHeight + vh * .25;
    let idx = -1;
    sub.targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top <= line) idx = i; });
    return idx;
  }
  function updateSubnav(idx) {
    if (!sub) return;
    if (idx === sub.current) return;
    sub.current = idx;
    sub.chips.forEach((c, i) => {
      c.classList.toggle('is-active', i === idx);
      if (i === idx) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current');
    });
    movePill(sub.pill, sub.chips[idx]);
    centerChip(sub.box, sub.chips[idx]);
  }
  if (sub) {
    window.addEventListener('resize', () => { sub.current = -2; });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { sub.current = -2; dirty = true; });
  }

  /* Menu mobile */
  const burger = $('.burger');
  const menu = $('#mobile-menu');
  function setMenu(open) {
    menuOpen = open;
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    menu.setAttribute('aria-hidden', String(!open));
  }
  if (burger && menu) {
    burger.addEventListener('click', () => setMenu(!menuOpen));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) setMenu(false); });
    window.addEventListener('resize', () => { if (menuOpen && vw > 1180) setMenu(false); });
  }

  /* =========================================================
     9. Bandeaux défilants (vitesse liée au scroll)
     ========================================================= */
  const marquees = $$('.marquee').map((el) => {
    const track = $('.marquee__track', el);
    if (!track || !track.children.length) return null;
    Array.from(track.children).forEach((n) => {
      const c = n.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      c.setAttribute('tabindex', '-1');
      track.appendChild(c);
    });
    const m = { el, track, x: 0, w: 0, dir: 1, speed: 1, hover: false, visible: true };
    const measure = () => { m.w = track.scrollWidth / 2; };
    measure();
    window.addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    el.addEventListener('mouseenter', () => { m.hover = true; });
    el.addEventListener('mouseleave', () => { m.hover = false; });
    if (hasIO) new IntersectionObserver(([e]) => { m.visible = e.isIntersecting; }).observe(el);
    return m;
  }).filter(Boolean);
  function updateMarquees(dt, vel) {
    marquees.forEach((m) => {
      if (!m.visible) return;
      if (vel > .8) m.dir = 1;
      else if (vel < -.8) m.dir = -1;
      const target = (m.hover ? .2 : 1) * (.8 + Math.min(Math.abs(vel) * .4, 16));
      m.speed = lerp(m.speed, target, .08);
      m.x -= m.speed * m.dir * (dt / 16.7);
      if (m.w) {
        if (m.x <= -m.w) m.x += m.w;
        if (m.x > 0) m.x -= m.w;
      }
      m.track.style.transform = 'translate3d(' + m.x.toFixed(2) + 'px,0,0)';
    });
  }

  /* =========================================================
     10. Plan de salle : Philibert passe de groupe en groupe
     ========================================================= */
  const routeSvg = $('#route');
  const routeCount = $('#route-count');
  let route = null;
  if (routeSvg) {
    const NS = 'http://www.w3.org/2000/svg';
    const mk = (tag, attrs, parent) => {
      const el = document.createElementNS(NS, tag);
      Object.keys(attrs).forEach((k) => el.setAttribute(k, attrs[k]));
      if (parent) parent.appendChild(el);
      return el;
    };
    const groups = [
      { x: 110, y: 108, n: 5 }, { x: 300, y: 82, n: 4 }, { x: 446, y: 198, n: 5 },
      { x: 262, y: 236, n: 4 }, { x: 96, y: 318, n: 5 }, { x: 400, y: 350, n: 4 },
    ];
    const pts = [[28, 412], [146, 140], [300, 124], [408, 222], [264, 276], [136, 300], [362, 330], [498, 414]];
    let d = 'M' + pts[0][0] + ',' + pts[0][1];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ' C' + c1[0].toFixed(1) + ',' + c1[1].toFixed(1) + ' ' + c2[0].toFixed(1) + ',' + c2[1].toFixed(1) + ' ' + p2[0] + ',' + p2[1];
    }
    mk('path', { d, class: 'route__base' }, routeSvg);
    const trail = mk('path', { d, class: 'route__trail' }, routeSvg);
    const gEls = groups.map((g) => {
      const el = mk('g', { class: 'grp' }, routeSvg);
      mk('circle', { cx: g.x, cy: g.y, r: 32, class: 'grp__ping' }, el);
      mk('circle', { cx: g.x, cy: g.y, r: 11, class: 'grp__table' }, el);
      for (let k = 0; k < g.n; k++) {
        const a = (k / g.n) * Math.PI * 2 - Math.PI / 2;
        mk('circle', { cx: (g.x + Math.cos(a) * 22).toFixed(1), cy: (g.y + Math.sin(a) * 22).toFixed(1), r: 6, class: 'grp__guest' }, el);
      }
      mk('rect', { x: g.x + 22, y: g.y - 34, width: 7, height: 7, class: 'grp__spark' }, el);
      return el;
    });
    mk('text', { x: 14, y: 436, class: 'route__entry' }, routeSvg).textContent = 'Entrée';
    const mage = mk('g', { class: 'mage' }, routeSvg);
    mk('circle', { cx: 0, cy: 0, r: 15, class: 'mage__halo' }, mage);
    mk('rect', { x: -5.5, y: -5.5, width: 11, height: 11, rx: 1.5, transform: 'rotate(45)', class: 'mage__body' }, mage);

    const L = trail.getTotalLength();
    trail.style.strokeDasharray = L + ' ' + L;
    const gLen = groups.map((g) => {
      let best = 0, bestD = Infinity;
      for (let s = 0; s <= L; s += 3) {
        const p = trail.getPointAtLength(s);
        const dd = (p.x - g.x) * (p.x - g.x) + (p.y - g.y) * (p.y - g.y);
        if (dd < bestD) { bestD = dd; best = s; }
      }
      return best;
    });
    route = { trail, mage, gEls, gLen, L, p: reduce ? 1 : 0, target: reduce ? 1 : 0, visible: false, lit: -1 };
    if (hasIO) new IntersectionObserver(([e]) => { route.visible = e.isIntersecting; }).observe(routeSvg);
    else route.visible = true;
  }
  function updateRoute() {
    if (!route) return;
    if (!reduce) {
      const r = routeSvg.getBoundingClientRect();
      route.target = clamp((vh * .85 - r.top) / (r.height + vh * .25), 0, 1);
    }
    route.p = reduce ? 1 : lerp(route.p, route.target, .08);
    const len = route.p * route.L;
    route.trail.style.strokeDashoffset = (route.L - len).toFixed(1);
    const pt = route.trail.getPointAtLength(Math.max(0.01, len));
    route.mage.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')');
    let n = 0;
    route.gEls.forEach((g, i) => {
      const on = len >= route.gLen[i] - 4;
      if (on) n++;
      if (on !== g._on) { g._on = on; g.classList.toggle('is-lit', on); }
    });
    if (n !== route.lit && routeCount) {
      route.lit = n;
      routeCount.textContent = n === route.gEls.length
        ? 'Tous vos invités émerveillés'
        : n + (n > 1 ? ' groupes émerveillés' : ' groupe émerveillé');
    }
  }

  /* =========================================================
     11. Panneaux d'événements (accueil) + « En savoir plus »
     ========================================================= */
  $$('.events').forEach((wrap) => {
    const items = $$('.event', wrap);
    const activate = (el) => items.forEach((i) => i.classList.toggle('is-active', i === el));
    items.forEach((el) => {
      if (fine) el.addEventListener('mouseenter', () => activate(el));
      el.addEventListener('focusin', () => activate(el));
      el.addEventListener('click', () => activate(el));
    });
  });

  $$('[data-more]').forEach((btn) => {
    const panel = document.getElementById(btn.dataset.more);
    if (!panel) return;
    btn.addEventListener('click', () => {
      const open = !panel.classList.contains('is-open');
      panel.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      const lbl = $('.btn__label > span', btn);
      if (lbl) lbl.textContent = open ? 'Réduire' : 'En savoir plus';
      if (open) {
        $$('[data-reveal], .eyebrow', panel).forEach((el) => el.classList.add('is-in'));
        setTimeout(() => panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }), 380);
      }
      dirty = true;
    });
  });

  /* Onglets des prestations (page Événements)
     Liens directs : evenements.html#close-up, #mentalisme, #pickpocket */
  $$('[data-tabs]').forEach((tabsEl) => {
    const list = $('.tabs__list', tabsEl);
    const pill = list ? $('.chips__pill', list) : null;
    const tabs = $$('[role=tab]', tabsEl);
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    let current = Math.max(0, tabs.findIndex((t) => t.classList.contains('is-active')));
    const revealMedia = (panel) => {
      const m = panel ? $('.disc__media', panel) : null;
      if (!m) return;
      m.classList.remove('is-in');
      requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add('is-in')));
    };
    const select = (i, opts) => {
      opts = opts || {};
      if (i < 0 || i >= tabs.length) return;
      const prev = current;
      current = i;
      tabs.forEach((t, k) => {
        const on = k === i;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach((p, k) => { if (p) { p.hidden = k !== i; p.classList.toggle('is-active', k === i); } });
      movePill(pill, tabs[i]);
      centerChip(list, tabs[i]);
      const panel = panels[i];
      if (panel && prev !== i && !reduce && panel.animate) {
        const dir = i > prev ? 1 : -1;
        $$('.disc__text > *', panel).forEach((el, k) => el.animate(
          [{ opacity: 0, transform: 'translateX(' + (28 * dir) + 'px)' }, { opacity: 1, transform: 'none' }],
          { duration: 650, delay: 40 + k * 60, easing: EASE, fill: 'backwards' }));
      }
      if (!opts.silent) revealMedia(panel);
      if (opts.hash && panel) { try { history.replaceState(null, '', '#' + panel.id); } catch (e) { /* file:// */ } }
      if (opts.focus) tabs[i].focus();
      dirty = true;
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i, { hash: true }));
      t.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); select((current + 1) % tabs.length, { focus: true, hash: true }); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); select((current - 1 + tabs.length) % tabs.length, { focus: true, hash: true }); }
      });
    });
    const fromHash = () => {
      const id = decodeURIComponent((window.location.hash || '').slice(1));
      const k = panels.findIndex((p) => p && p.id === id);
      if (k < 0) return false;
      select(k);
      const sec = tabsEl.closest('section') || tabsEl;
      setTimeout(() => sec.scrollIntoView({ behavior: 'auto', block: 'start' }), 40);
      return true;
    };
    if (!fromHash()) {
      select(current, { silent: true });
      /* Première apparition : la photo de l'onglet actif se dévoile à l'arrivée dans l'écran */
      if (hasIO) {
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); revealMedia(panels[current]); } }, { threshold: .2 });
        io.observe(tabsEl);
      } else revealMedia(panels[current]);
    }
    window.addEventListener('hashchange', fromHash);
    window.addEventListener('resize', () => movePill(pill, tabs[current]));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => movePill(pill, tabs[current]));
  });

  /* =========================================================
     12. Manifeste : les mots s'allument au fil du scroll
     ========================================================= */
  let stK = -1;
  function updateStatement(r) {
    if (r.bottom < -100 || r.top > vh + 100) return;
    const p = clamp((vh * .82 - r.top) / (r.height + vh * .3), 0, 1);
    const k = Math.round(p * statementWords.length);
    if (k === stK) return;
    stK = k;
    statementWords.forEach((w, i) => w.classList.toggle('is-lit', i < k));
  }

  /* =========================================================
     13. Galerie : filtres animés + visionneuse
     ========================================================= */
  const gItems = gallery ? $$('.gitem', gallery) : [];
  const gPill = filters ? $('.chips__pill', filters) : null;
  function applyFilter(cat) {
    const first = new Map(gItems.map((el) => [el, el.getBoundingClientRect()]));
    gItems.forEach((el) => { el.hidden = !(cat === 'tout' || el.dataset.cat === cat); });
    if (reduce) return;
    gItems.forEach((el, i) => {
      if (el.hidden) return;
      const f = first.get(el);
      const l = el.getBoundingClientRect();
      if (!f.width) {
        el.classList.add('is-in');
        el.animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: (i % 6) * 40, easing: EASE, fill: 'backwards' });
      } else {
        const dx = f.left - l.left, dy = f.top - l.top, sx = f.width / l.width, sy = f.height / l.height;
        el.animate([
          { transformOrigin: 'top left', transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')' },
          { transformOrigin: 'top left', transform: 'none' },
        ], { duration: 700, easing: EASE });
      }
    });
  }
  if (filters && gallery) {
    const chips = $$('.chip', filters);
    chips.forEach((btn) => {
      btn.addEventListener('click', () => {
        chips.forEach((c) => { c.classList.toggle('is-active', c === btn); c.setAttribute('aria-pressed', String(c === btn)); });
        movePill(gPill, btn);
        centerChip(filters, btn);
        applyFilter(btn.dataset.filter);
      });
    });
    const sync = () => movePill(gPill, $('.chip.is-active', filters));
    sync();
    window.addEventListener('resize', sync);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
  }

  /* Visionneuse */
  const lb = $('#lightbox');
  const lbMedia = $('#lb-media');
  const lbCap = $('#lb-caption');
  const lbCount = $('#lb-count');
  let lbList = [], lbIndex = 0, lbLastFocus = null;
  function lbRender(dir) {
    const it = lbList[lbIndex];
    const cat = CATS[it.categorie] || '';
    lbMedia.innerHTML = it.src
      ? '<img src="' + esc(it.src) + '" alt="' + esc(it.legende || cat) + '" data-ph-kind="photo">'
      : '<div class="lightbox__ph">' + phHTML('photo', (cat ? 'Photo · ' + cat : 'Photo') + ' · à venir') + '</div>';
    lbCap.innerHTML = (cat ? '<b>' + esc(cat) + '</b>' : '') + esc(it.legende || '');
    lbCount.textContent = (lbIndex + 1) + ' / ' + lbList.length;
    if (dir && lbMedia.animate && !reduce) {
      lbMedia.animate([{ opacity: 0, transform: 'translateX(' + (dir * 40) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 550, easing: EASE });
    }
  }
  function lbOpen(list, index) {
    if (!lb || !list.length) return;
    lbList = list;
    lbIndex = Math.max(0, index);
    lbLastFocus = document.activeElement;
    lbRender(0);
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    root.classList.add('lb-open');
    setTimeout(() => $('.lightbox__close', lb).focus(), 60);
  }
  function lbClose() {
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    root.classList.remove('lb-open');
    if (lbLastFocus && lbLastFocus.focus) lbLastFocus.focus({ preventScroll: true });
  }
  function lbGo(d) {
    lbIndex = (lbIndex + d + lbList.length) % lbList.length;
    lbRender(d);
  }
  if (lb) {
    $$('[data-close]', lb).forEach((b) => b.addEventListener('click', lbClose));
    $('#lb-prev').addEventListener('click', () => lbGo(-1));
    $('#lb-next').addEventListener('click', () => lbGo(1));
    window.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') lbClose();
      else if (e.key === 'ArrowLeft') lbGo(-1);
      else if (e.key === 'ArrowRight') lbGo(1);
      else if (e.key === 'Tab') {
        const f = $$('button', lb);
        const i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
    let tx = 0;
    lb.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 50) lbGo(dx < 0 ? 1 : -1);
    });
  }
  $$('[data-gallery]').forEach((box) => {
    $$('.gitem', box).forEach((el) => {
      $('.gitem__btn', el).addEventListener('click', () => {
        const visible = $$('.gitem', box).filter((g) => !g.hidden);
        lbOpen(visible.map((g) => galleryData[+g.dataset.index]), visible.indexOf(el));
      });
    });
  });

  /* =========================================================
     15. Pickpocket : les objets disparaissent au scroll
     ========================================================= */
  const pp = $('.pp');
  const ppItems = pp ? $$('.pp__item', pp) : [];
  const ppPhases = pp ? $$('.pp__phase', pp) : [];
  const ppCount = $('#pp-count');
  const ppCountLabel = ppCount ? ppCount.previousElementSibling : null;
  const ppTime = $('#pp-time');
  const ppBar = $('#pp-bar');
  const ORDER = [2, 0, 4, 1, 5, 3];
  const TH = [.1, .19, .28, .37, .46, .55];
  const RETURN_AT = .76;
  ppItems.forEach((it, i) => {
    it._status = $('.pp__status', it);
    it._orig = it._status.textContent;
    it._st = false;
    it.style.setProperty('--n', i);
  });
  let ppPhase = -1, ppRet = null;

  function puff(it) {
    if (reduce) return;
    const svg = $('svg', it);
    const r = it.getBoundingClientRect();
    const s = svg.getBoundingClientRect();
    const cx = s.left - r.left + s.width / 2;
    const cy = s.top - r.top + s.height / 2;
    for (let i = 0; i < 14; i++) {
      const d = document.createElement('span');
      d.className = 'pp-dot';
      const a = Math.random() * Math.PI * 2;
      const dist = 20 + Math.random() * 46;
      d.style.left = cx + 'px';
      d.style.top = cy + 'px';
      d.style.setProperty('--tx', (Math.cos(a) * dist).toFixed(1) + 'px');
      d.style.setProperty('--ty', (Math.sin(a) * dist - 12).toFixed(1) + 'px');
      d.style.animationDelay = (Math.random() * 120).toFixed(0) + 'ms';
      it.appendChild(d);
      d.addEventListener('animationend', () => d.remove());
    }
  }

  function updatePP() {
    const r = pp.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    const p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
    const returned = p >= RETURN_AT;
    const n = returned ? 0 : TH.filter((t) => p >= t).length;

    ORDER.forEach((idx, k) => {
      const it = ppItems[idx];
      if (!it) return;
      const stolen = k < n;
      if (stolen === it._st) return;
      it._st = stolen;
      it.classList.toggle('is-stolen', stolen);
      if (stolen) { it.classList.remove('is-returned'); it._status.textContent = 'Subtilisé'; puff(it); }
      else if (!returned) it._status.textContent = it._orig;
    });

    if (returned !== ppRet) {
      ppRet = returned;
      ppItems.forEach((it) => {
        it.classList.toggle('is-returned', returned);
        if (returned) it._status.textContent = 'Rendu ✓';
        else if (!it._st) it._status.textContent = it._orig;
      });
      if (ppCountLabel) ppCountLabel.textContent = returned ? 'Objets rendus' : 'Objets subtilisés';
    }

    const phase = p < TH[0] ? 0 : returned ? 2 : 1;
    if (phase !== ppPhase) {
      ppPhase = phase;
      ppPhases.forEach((el, i) => el.classList.toggle('is-active', i === phase));
    }

    const shown = (returned ? ppItems.length : n) + '/' + ppItems.length;
    if (ppCount.textContent !== shown) ppCount.textContent = shown;
    const secs = Math.round(Math.min(p, RETURN_AT) / RETURN_AT * 74);
    ppTime.textContent = String((secs / 60) | 0).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0');
    ppBar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }

  /* =========================================================
     16. Déroulement : la ligne se dessine au scroll
     ========================================================= */
  const steps = $('#steps');
  const stepItems = steps ? $$('.step', steps) : [];
  const stepsTrack = steps ? $('.steps__track', steps) : null;
  /* Lecture : position du bloc et, sur mobile, hauteur de chaque étape */
  function readSteps() {
    const r = steps.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) return null;
    return { top: r.top, offs: vw <= 980 ? stepItems.map((s) => s.offsetTop) : null };
  }
  let stepsH = '';
  function updateSteps(m) {
    if (!m) return;
    if (m.offs) {
      const len = Math.max(1, m.offs[m.offs.length - 1]);
      const h = len + 'px';
      if (h !== stepsH) { stepsH = h; stepsTrack.style.height = h; }
      const p = clamp((vh * .62 - (m.top + 20)) / len, 0, 1);
      stepsTrack.style.setProperty('--p', p.toFixed(4));
      stepItems.forEach((s, i) => s.classList.toggle('is-on', p > .005 && p * len >= m.offs[i] - 2));
    } else {
      if (stepsH) { stepsH = ''; stepsTrack.style.height = ''; }
      const p = clamp((vh * .85 - m.top) / (vh * .5), 0, 1);
      stepsTrack.style.setProperty('--p', p.toFixed(4));
      stepItems.forEach((s, i) => s.classList.toggle('is-on', p > .02 && p >= i / (stepItems.length - 1) - .001));
    }
  }

  /* =========================================================
     17. Curseur (losange qui suit la souris)
     ========================================================= */
  const cursor = $('.cursor');
  const ring = cursor ? $('.cursor__ring', cursor) : null;
  const cursorOn = !!(ring && fine && !reduce);
  const cur = { x: -100, y: -100, tx: -100, ty: -100, s: 1, ts: 1, r: 45, tr: 45 };
  const HOVER_SEL = 'a, button, .pc-wrap, .xc, select, label.check, .marquee__item, .footer__giant .ch, .values li, .event';
  if (cursorOn) {
    window.addEventListener('pointermove', (e) => {
      cur.tx = e.clientX; cur.ty = e.clientY;
      if (!cursor.classList.contains('is-visible')) {
        cursor.classList.add('is-visible');
        cur.x = cur.tx; cur.y = cur.ty;
      }
    }, { passive: true });
    root.addEventListener('mouseleave', () => cursor.classList.remove('is-visible'));
    document.addEventListener('pointerover', (e) => {
      const t = e.target.closest ? e.target.closest(HOVER_SEL) : null;
      const field = e.target.closest ? e.target.closest('input, textarea') : null;
      cursor.classList.toggle('is-hover', !!t);
      cursor.classList.toggle('is-light', !!(e.target.closest && e.target.closest('.section--light')));
      cur.ts = t ? 1.8 : field ? .6 : 1;
      cur.tr = t ? 0 : 45;
    });
    document.addEventListener('pointerdown', () => { cur.s *= .7; });
  }
  function updateCursor() {
    /* Au repos : rien à recalculer ni à repeindre */
    if (Math.abs(cur.tx - cur.x) < .05 && Math.abs(cur.ty - cur.y) < .05 && Math.abs(cur.ts - cur.s) < .002 && Math.abs(cur.tr - cur.r) < .05) return;
    cur.x = lerp(cur.x, cur.tx, .22);
    cur.y = lerp(cur.y, cur.ty, .22);
    cur.s = lerp(cur.s, cur.ts, .14);
    cur.r = lerp(cur.r, cur.tr, .14);
    ring.style.transform = 'translate3d(' + cur.x.toFixed(1) + 'px,' + cur.y.toFixed(1) + 'px,0) rotate(' + cur.r.toFixed(1) + 'deg) scale(' + cur.s.toFixed(3) + ')';
  }

  /* =========================================================
     18. Boutons magnétiques, lumière, cartes inclinables
     ========================================================= */
  if (fine && !reduce) {
    $$('.magnetic').forEach((el) => {
      el._tx = 0; el._ty = 0;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const cx = r.left - el._tx + r.width / 2;
        const cy = r.top - el._ty + r.height / 2;
        el._tx = (e.clientX - cx) * .22;
        el._ty = (e.clientY - cy) * .32;
        el.style.translate = el._tx.toFixed(1) + 'px ' + el._ty.toFixed(1) + 'px';
      });
      el.addEventListener('pointerleave', () => { el._tx = 0; el._ty = 0; el.style.translate = ''; });
    });
  }

  $$('.btn').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--bx', (e.clientX - r.left).toFixed(0) + 'px');
      b.style.setProperty('--by', (e.clientY - r.top).toFixed(0) + 'px');
    });
  });

  $$('.tilt').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      if (fine && !reduce) {
        card.style.transform = 'perspective(1000px) rotateX(' + ((.5 - y) * 7).toFixed(2) + 'deg) rotateY(' + ((x - .5) * 9).toFixed(2) + 'deg) translate3d(0,-4px,0)';
      }
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });

  /* Éclats de symboles au clic */
  const COLORS = ['#D6C3A1', '#E6D8BF', '#F0EDE7', '#B8A27C'];
  function burst(x, y) {
    if (reduce) return;
    for (let i = 0; i < 10; i++) {
      const s = document.createElement('span');
      s.className = 'burst-p';
      s.textContent = SUITS[i % 4] + VS;
      const a = (i / 10) * Math.PI * 2 + Math.random() * .6;
      const d = 36 + Math.random() * 46;
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.color = COLORS[i % COLORS.length];
      s.style.fontSize = (10 + Math.random() * 9).toFixed(0) + 'px';
      s.style.setProperty('--tx', (Math.cos(a) * d).toFixed(1) + 'px');
      s.style.setProperty('--ty', (Math.sin(a) * d).toFixed(1) + 'px');
      s.style.setProperty('--rot', ((Math.random() - .5) * 360).toFixed(0) + 'deg');
      document.body.appendChild(s);
      s.addEventListener('animationend', () => s.remove());
    }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest ? e.target.closest('.btn, .pc-wrap') : null;
    if (!b || e.detail === 0) return;
    burst(e.clientX, e.clientY);
  });

  /* =========================================================
     19. Expérience de mentalisme (jeu interactif — inchangé)
     (six figures montrées, cinq figures différentes révélées :
      la carte choisie a forcément « disparu »)
     ========================================================= */
  const xp = $('.xp');
  const table = $('#xp-table');
  const instr = $('#xp-instr');
  const goBtn = $('#xp-go');
  const resetBtn = $('#xp-reset');
  const ctaBtn = $('#xp-cta');

  if (xp) {
    xp.addEventListener('pointermove', (e) => {
      const r = xp.getBoundingClientRect();
      xp.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      xp.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  }

  if (table && instr && goBtn) {
    const RANKS = ['R', 'D', 'V'];
    const shuffle = (arr) => {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        const t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    };
    const makeSets = () => {
      const A = [], B = [];
      RANKS.forEach((r) => {
        const blacks = shuffle([0, 3]);
        const reds = shuffle([1, 2]);
        A.push({ r, s: blacks[0] }, { r, s: reds[0] });
        B.push({ r, s: blacks[1] }, { r, s: reds[1] });
      });
      return { A: shuffle(A), B: shuffle(B).slice(0, 5) };
    };
    const cardHTML = (c, k) => {
      const s = SUITS[c.s] + VS;
      const red = c.s === 1 || c.s === 2;
      return '<div class="xc" style="--k:' + k + '"><div class="xc__wig"><div class="xc__inner">' +
        '<div class="pc-back"><span></span></div>' +
        '<div class="pc-face' + (red ? ' is-red' : '') + '">' +
        '<span class="pc-corner"><b>' + c.r + '</b><i>' + s + '</i></span>' +
        '<span class="pc-center"><b>' + c.r + '</b><i>' + s + '</i></span>' +
        '<span class="pc-corner pc-corner--br"><b>' + c.r + '</b><i>' + s + '</i></span>' +
        '</div></div></div></div>';
    };
    const anim = (el, kf, o) => {
      if (!el.animate) return Promise.resolve();
      const a = el.animate(kf, Object.assign({ fill: 'both', easing: EASE }, o));
      return a.finished ? a.finished.catch(() => {}) : wait((o.duration || 0) + (o.delay || 0));
    };
    const setInstr = (html) => {
      instr.innerHTML = html;
      if (instr.animate && !reduce) instr.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: EASE });
    };
    const centerOffsets = (els) => {
      const tr = table.getBoundingClientRect();
      const cx = tr.left + tr.width / 2;
      const cy = tr.top + tr.height / 2;
      return els.map((el) => {
        const r = el.getBoundingClientRect();
        return [cx - (r.left + r.width / 2), cy - (r.top + r.height / 2)];
      });
    };
    const face = (el, up) => $('.xc__inner', el).classList.toggle('is-up', up);

    let sets = null;
    let busy = false;

    async function startXP() {
      sets = makeSets();
      setInstr('Choisissez <em>mentalement</em> une carte parmi les six. Ne cliquez pas&nbsp;: mémorisez-la, simplement.');
      table.innerHTML = sets.A.map(cardHTML).join('');
      const els = $$('.xc', table);
      els.forEach((el) => face(el, true));
      await Promise.all(els.map((el, i) => anim(el,
        [{ opacity: 0, transform: 'translateY(-40px) rotate(-8deg) scale(.92)' }, { opacity: 1, transform: 'none' }],
        { duration: 750 * D, delay: i * 90 * D })));
      table.classList.add('is-choose');
      goBtn.disabled = false;
    }

    async function perform() {
      if (busy || !sets) return;
      busy = true;
      goBtn.disabled = true;
      table.classList.remove('is-choose');
      setInstr('Concentrez-vous sur votre carte. Visualisez-la… intensément.');

      let els = $$('.xc', table);
      els.forEach((el, i) => setTimeout(() => face(el, false), i * 90 * D));
      await wait((els.length * 90 + 700) * D);

      const off = centerOffsets(els);
      await Promise.all(els.map((el, i) => anim(el,
        [{ transform: 'none' }, { transform: 'translate(' + off[i][0] + 'px,' + off[i][1] + 'px) rotate(' + ((i - 2.5) * 2) + 'deg)' }],
        { duration: 650 * D, delay: i * 45 * D })));

      table.classList.add('is-shuffling');
      setInstr('Je lis dans vos pensées…');
      await wait(1700 * D);
      table.classList.remove('is-shuffling');

      table.innerHTML = sets.B.map(cardHTML).join('');
      els = $$('.xc', table);
      const off2 = centerOffsets(els);
      await Promise.all(els.map((el, i) => anim(el,
        [{ transform: 'translate(' + off2[i][0] + 'px,' + off2[i][1] + 'px) rotate(' + ((i - 2) * 2) + 'deg)' }, { transform: 'none' }],
        { duration: 850 * D, delay: (120 + i * 70) * D })));

      setInstr('Et maintenant… regardez bien.');
      els.forEach((el, i) => setTimeout(() => face(el, true), i * 130 * D));
      await wait((els.length * 130 + 800) * D);

      setInstr('<strong>J’ai fait disparaître votre carte.</strong> Vérifiez&nbsp;: elle n’est plus dans le jeu.');
      goBtn.hidden = true;
      resetBtn.hidden = false;
      ctaBtn.hidden = false;
      busy = false;
    }

    async function resetXP() {
      if (busy) return;
      busy = true;
      resetBtn.hidden = true;
      ctaBtn.hidden = true;
      goBtn.hidden = false;
      goBtn.disabled = true;
      const els = $$('.xc', table);
      await Promise.all(els.map((el, i) => anim(el,
        [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(24px) scale(.94)' }],
        { duration: 420 * D, delay: i * 40 * D, easing: 'ease-in' })));
      await startXP();
      busy = false;
    }

    goBtn.disabled = true;
    goBtn.addEventListener('click', perform);
    if (resetBtn) resetBtn.addEventListener('click', resetXP);

    table.addEventListener('click', (e) => {
      const c = e.target.closest('.xc');
      if (!c || !table.classList.contains('is-choose')) return;
      c.classList.remove('is-nudge');
      void c.offsetWidth;
      c.classList.add('is-nudge');
      setInstr('Inutile de cliquer&nbsp;: gardez-la <em>en tête</em>, puis appuyez sur le bouton.');
    });

    if (hasIO) {
      const xpIO = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        xpIO.disconnect();
        setTimeout(startXP, 250);
      }, { threshold: .35 });
      xpIO.observe(table);
    } else {
      startXP();
    }
  }

  /* =========================================================
     20. Témoignages
     ========================================================= */
  const quotes = $$('.quote');
  const dots = $$('.quotes__dot');
  const qNav = $('.quotes__nav');
  let qi = 0;
  function showQuote(i) {
    if (!quotes.length) return;
    i = (i + quotes.length) % quotes.length;
    quotes[qi].classList.remove('is-active');
    dots[qi].classList.remove('is-active');
    dots[qi].setAttribute('aria-selected', 'false');
    if (i === qi) void dots[qi].offsetWidth;
    qi = i;
    quotes[qi].classList.add('is-active');
    dots[qi].classList.add('is-active');
    dots[qi].setAttribute('aria-selected', 'true');
  }
  dots.forEach((d, i) => {
    d.addEventListener('click', () => showQuote(i));
    if (!reduce) $('span', d).addEventListener('animationend', () => { if (i === qi) showQuote(qi + 1); });
  });
  const qPrev = $('#q-prev');
  const qNext = $('#q-next');
  if (qPrev) qPrev.addEventListener('click', () => showQuote(qi - 1));
  if (qNext) qNext.addEventListener('click', () => showQuote(qi + 1));
  const testimonials = $('.testimonials');
  if (testimonials && qNav) {
    let inView = false, hover = false;
    const sync = () => qNav.classList.toggle('is-paused', hover || !inView);
    testimonials.addEventListener('mouseenter', () => { hover = true; sync(); });
    testimonials.addEventListener('mouseleave', () => { hover = false; sync(); });
    if (hasIO) new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold: .3 }).observe(testimonials);
    else { inView = true; sync(); }
  }

  /* =========================================================
     21. FAQ (accordéon)
     ========================================================= */
  $$('.faq__item').forEach((item) => {
    const q = $('.faq__q', item);
    q.addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      $$('.faq__item.is-open').forEach((o) => {
        if (o === item) return;
        o.classList.remove('is-open');
        $('.faq__q', o).setAttribute('aria-expanded', 'false');
      });
      item.classList.toggle('is-open', open);
      q.setAttribute('aria-expanded', String(open));
      dirty = true;
    });
  });

  /* =========================================================
     22. Formulaire de contact — envoi réel (FormSubmit)
     Pré-remplissage : contact.html?type=Mariage&prestation=Mentalisme
     ========================================================= */
  const form = $('#contact-form');
  if (form) {
    const note = $('#form-note');
    const submit = $('#form-submit');
    const success = $('#form-success');
    const endpoint = contactC.formulaire || '';

    const prefill = (sel, value) => {
      const s = $(sel, form);
      if (!s || !value) return;
      const opt = Array.from(s.options).find((o) => o.text === value || o.value === value);
      if (!opt) return;
      s.value = opt.value || opt.text;
      const f = s.closest('.field');
      f.classList.add('is-prefilled');
    };
    prefill('#f-type', params.get('type'));
    prefill('#f-presta', params.get('prestation'));
    const lieuP = params.get('lieu');
    const lieuInput = $('#f-lieu', form);
    if (lieuP && lieuInput && !lieuInput.value) lieuInput.value = lieuP;

    $$('input, select, textarea', form).forEach((f) => {
      const clear = () => { const w = f.closest('.field, .check'); if (w) w.classList.remove('is-invalid'); };
      f.addEventListener('input', clear);
      f.addEventListener('change', clear);
    });

    const fields = () => {
      const d = new FormData(form);
      const date = d.get('date') ? String(d.get('date')).split('-').reverse().join('/') : '';
      return {
        nom: String(d.get('nom') || '').trim(),
        email: String(d.get('email') || '').trim(),
        telephone: String(d.get('telephone') || '').trim(),
        date_evenement: date,
        lieu: String(d.get('lieu') || '').trim(),
        type_evenement: String(d.get('type') || ''),
        prestation: String(d.get('prestation') || ''),
        invites: String(d.get('invites') || ''),
        budget: String(d.get('budget') || '').trim(),
        origine: String(d.get('origine') || ''),
        /* Demande envoyée depuis la version anglaise : Philibert le voit tout de suite */
        message: (document.documentElement.lang === 'en' ? '[Demande envoyée depuis la version anglaise du site]\n' : '') + String(d.get('message') || '').trim(),
        honey: String(d.get('_honey') || ''),
      };
    };
    /* Provenance de la visite (site d'origine ou campagne), pour le CRM uniquement.
       Mémorisée le temps de la visite seulement si les statistiques sont acceptées. */
    const sourceAuto = (() => {
      try {
        const ref = document.referrer ? new URL(document.referrer).hostname : '';
        const here = params.get('utm_source') || (ref && ref !== window.location.hostname ? ref : '');
        const remembered = sessionStorage.getItem('pm-source') || '';
        return here || remembered || (ref ? 'navigation sur le site' : 'accès direct');
      } catch (err) { return ''; }
    })();
    const shownAt = Date.now();
    const crmUrl = (C.crm && /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(String(C.crm.url || '').trim())) ? String(C.crm.url).trim() : '';
    const mailtoHref = (f) => {
      const body = [
        'Nom : ' + f.nom, 'E-mail : ' + f.email, 'Téléphone : ' + (f.telephone || '—'),
        'Date : ' + (f.date_evenement || 'à définir'), 'Lieu : ' + (f.lieu || '—'),
        'Type d’événement : ' + f.type_evenement, 'Prestation : ' + (f.prestation || '—'),
        'Nombre d’invités : ' + (f.invites || '—'), 'Budget : ' + (f.budget || '—'), 'Connu via : ' + (f.origine || '—'), '', f.message,
      ].join('\n');
      return 'mailto:' + (contactC.email || '') + '?subject=' + encodeURIComponent('Demande de devis — ' + f.type_evenement) + '&body=' + encodeURIComponent(body);
    };
    const setLoading = (on) => {
      submit.disabled = on;
      submit.classList.toggle('is-loading', on);
      const lbl = $('.btn__label > span', submit);
      if (lbl) lbl.textContent = on ? 'Envoi en cours…' : 'Envoyer ma demande';
    };
    const done = () => {
      form.classList.add('is-sent');
      success.hidden = false;
      note.textContent = '';
      const r = success.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + 60);
      form.reset();
    };
    const fail = (f) => {
      setLoading(false);
      note.innerHTML = 'Dernière étape&nbsp;: <a class="u-link" href="' + esc(mailtoHref(f)) + '">envoyez votre demande par e-mail</a>, elle est déjà rédigée' +
        (contactC.telephone ? '. Philibert répond aussi au <a class="u-link" href="' + esc(telHref) + '">' + esc(contactC.telephone) + '</a>' : '') + '.';
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstBad = null;
      $$('input, select, textarea', form).forEach((f) => {
        if (f.name === '_honey') return;
        const wrap = f.closest('.field, .check');
        if (wrap) wrap.classList.remove('is-invalid');
        if (!f.checkValidity()) {
          if (wrap) { void wrap.offsetWidth; wrap.classList.add('is-invalid'); }
          firstBad = firstBad || f;
        }
      });
      if (firstBad) {
        firstBad.focus();
        note.textContent = firstBad.type === 'checkbox'
          ? 'Merci d’accepter l’utilisation de vos informations pour pouvoir vous répondre.'
          : firstBad.type === 'email' && firstBad.value ? 'L’adresse e-mail semble incomplète.' : 'Merci de compléter les champs obligatoires (*).';
        return;
      }
      const f = fields();
      if (f.honey) { done(); return; } // robot
      if ((!endpoint && !crmUrl) || !window.fetch) { window.location.href = mailtoHref(f); note.textContent = 'Votre messagerie s’ouvre avec la demande pré-remplie.'; return; }

      setLoading(true);
      note.textContent = '';
      /* Envoi réussi : statistique anonyme (type d'événement seulement, jamais le nom ni l'e-mail) */
      const sent = () => { setLoading(false); done(); track('generate_lead', { type_evenement: f.type_evenement || 'non précisé', formulaire: 'devis' }); };

      /* 1) CRM privé Google Sheets (Apps Script) — il prévient aussi Philibert par e-mail */
      if (crmUrl) {
        const body = new URLSearchParams({
          nom: f.nom, email: f.email, telephone: f.telephone, type: f.type_evenement, date: f.date_evenement,
          lieu: f.lieu, invites: f.invites, budget: f.budget, prestation: f.prestation, origine: f.origine,
          source: sourceAuto, message: f.message, page: window.location.pathname.split('/').pop() || 'contact.html',
          _honey: f.honey, _delai: String(Math.round((Date.now() - shownAt) / 1000)),
        });
        fetch(crmUrl, { method: 'POST', body })
          .then((r) => r.json())
          .then((d) => { if (d && d.ok) sent(); else throw new Error('crm'); })
          .catch(() => { if (endpoint) sendMail(); else fail(f); });
        return;
      }
      sendMail();

      /* 2) Sinon (ou en secours) : envoi par e-mail via FormSubmit */
      function sendMail() {
      const payload = {
        _subject: 'Demande de devis — ' + f.type_evenement + (f.date_evenement ? ' — ' + f.date_evenement : ''),
        _template: 'table',
        _captcha: 'false',
        Nom: f.nom,
        email: f.email,
        Téléphone: f.telephone || '—',
        'Date de l’événement': f.date_evenement || 'à définir',
        Lieu: f.lieu || '—',
        'Type d’événement': f.type_evenement,
        Prestation: f.prestation || 'Pas encore décidé',
        'Nombre d’invités': f.invites || '—',
        Budget: f.budget || '—',
        'Connu via': f.origine || '—',
        Message: f.message || '—',
      };
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      })
        .then((r) => r.json().catch(() => ({})).then((d) => ({ ok: r.ok, d })))
        .then((res) => {
          if (res.ok && (res.d.success === true || res.d.success === 'true')) sent();
          else fail(f);
        })
        .catch(() => fail(f));
      }
    });

    const again = $('#form-again');
    if (again) again.addEventListener('click', () => {
      form.classList.remove('is-sent');
      success.hidden = true;
      setLoading(false);
      const first = $('#f-name');
      if (first) first.focus();
    });
  }

  /* =========================================================
     23. Transitions entre les pages
     (navigateurs récents : transition native ; sinon fondu)
     ========================================================= */
  if (!('onpagereveal' in window) && !reduce) {
    document.addEventListener('click', (e) => {
      const a = e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      let url;
      try { url = new URL(a.href, window.location.href); } catch (err) { return; }
      if (url.protocol !== window.location.protocol || url.host !== window.location.host) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      if (!/(\.html?|\/)$/.test(url.pathname)) return;
      e.preventDefault();
      root.classList.add('is-leaving');
      setTimeout(() => { window.location.href = a.href; }, 300);
    });
    window.addEventListener('pageshow', (e) => { if (e.persisted) root.classList.remove('is-leaving'); });
  }

  /* =========================================================
     24. Boucle d'animation principale
     ========================================================= */
  let sy = window.scrollY;
  let lastSy = sy;
  let vel = 0;
  let lastT = performance.now();

  window.addEventListener('scroll', () => { sy = window.scrollY; dirty = true; }, { passive: true });
  window.addEventListener('resize', () => { vw = window.innerWidth; vh = window.innerHeight; dirty = true; });

  function frame(now) {
    const dt = Math.min(64, now - lastT);
    lastT = now;
    const dy = sy - lastSy;
    lastSy = sy;
    vel = lerp(vel, dy, .12);

    if (dirty) {
      dirty = false;
      /* 1. Toutes les mesures d'abord… */
      const docH = root.scrollHeight;
      const pRects = readParallax();
      const footTop = mcta && footerEl ? footerEl.getBoundingClientRect().top : Infinity;
      const subIdx = readSubnav();
      const stRect = statementEl ? statementEl.getBoundingClientRect() : null;
      const stepsM = steps && stepsTrack ? readSteps() : null;
      /* 2. …puis toutes les modifications, en une seule passe */
      updateProgress(sy, docH);
      updateNav(sy);
      updateHeroScroll(sy);
      updateParallax(pRects);
      updateMcta(sy, footTop);
      updateSubnav(subIdx);
      if (stRect) updateStatement(stRect);
      if (stepsM) updateSteps(stepsM);
      if (pp) updatePP();
    }
    if (route && route.visible) updateRoute();
    if (heroVisible) updateHeroPointer(now);
    if (marquees.length && !reduce) updateMarquees(dt, vel);
    if (cursorOn) updateCursor();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Tout s'est bien initialisé : on annule le filet de sécurité.
  clearTimeout(window.__failsafe);
})();
