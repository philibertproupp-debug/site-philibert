/* =========================================================
   PHILIBERT LE MAGICIEN — en-tête et pied de page communs
   Ce fichier génère la barre de navigation, le menu mobile et
   le pied de page de TOUTES les pages : une seule modification
   ici s'applique partout.
   ========================================================= */
(function () {
  'use strict';

  var C = window.CONTENU || {};
  var page = document.body.getAttribute('data-page') || '';
  var me = document.currentScript;

  /* Langue choisie par le visiteur (bouton FR / EN en haut à gauche, voir traduction.js).
     Le français est la langue par défaut ; le choix est gardé sur l'appareil. */
  var LANG = 'fr';
  try {
    var qLang = (location.search.match(/[?&]lang=(en|fr)\b/) || [])[1];
    if (qLang) localStorage.setItem('pm-langue', qLang);
    LANG = (qLang || localStorage.getItem('pm-langue')) === 'en' ? 'en' : 'fr';
  } catch (e) { LANG = /[?&]lang=en\b/.test(location.search) ? 'en' : 'fr'; }
  document.documentElement.lang = LANG;
  var LANG_LABEL = LANG === 'en' ? 'Version française' : 'English version';
  var LANG_BTN = '<button class="lang" type="button" data-lang-toggle translate="no" aria-label="' + LANG_LABEL + '" title="' + LANG_LABEL + '">' +
    '<span class="lang__opt' + (LANG === 'fr' ? ' is-on' : '') + '" lang="fr">FR</span>' +
    '<span class="lang__opt' + (LANG === 'en' ? ' is-on' : '') + '" lang="en">EN</span></button>';

  var NAV = [
    { id: 'accueil', href: 'index.html', label: 'Accueil' },
    { id: 'evenements', href: 'evenements.html', label: 'Événements' },
    { id: 'references', href: 'references.html', label: 'Références' },
    { id: 'a-propos', href: 'a-propos.html', label: 'À propos' },
    { id: 'contact', href: 'contact.html', label: 'Contact' },
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var contact = C.contact || {};
  var tel = contact.telephone || '';
  var telHref = 'tel:' + tel.replace(/[^\d+]/g, '').replace(/^0/, '+33');
  var mail = contact.email || '';

  var MARK = '<svg class="brand__mark" viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">' +
    '<rect x="5" y="5" width="18" height="18" rx="2" transform="rotate(45 14 14)" fill="#D6C3A1"/>' +
    '<circle class="brand__pupil" cx="14" cy="14" r="3.2" fill="#101820"/></svg>';

  /* Le logo (contenu.js › logo.src) remplace le losange, à gauche du nom.
     S'il est introuvable, le losange doré reste affiché. */
  function brand(extra) {
    var logo = C.logo || {};
    var h = parseInt(logo.hauteur, 10) || 36;
    var img = logo.src
      ? '<img class="brand__logo" src="' + esc(logo.src) + '" alt="" style="--logo-h:' + h + 'px" onerror="var b=this.closest(\'.brand\');if(b)b.classList.remove(\'brand--img\');this.remove()">'
      : '';
    var word = '<span class="brand__word">' + img + MARK + '<span class="brand__text">Philibert<small>Le Magicien</small></span></span>';
    return '<a href="index.html" class="brand' + (logo.src ? ' brand--img' : '') + (extra ? ' ' + extra : '') + '" aria-label="Philibert Le Magicien, accueil">' + word + '</a>';
  }

  function navLinks(cls) {
    return NAV.map(function (n, i) {
      var cur = n.id === page;
      return '<a href="' + n.href + '"' + (cls === 'mobile' ? '' : ' data-scramble') +
        (cur ? ' class="is-current" aria-current="page"' : '') + '>' +
        (cls === 'mobile' ? '<small>' + String(i + 1).padStart(2, '0') + '</small>' : '') + n.label + '</a>';
    }).join('');
  }

  var ARROW = '<svg class="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
  var PHONE_D = 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z';
  var PHONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + PHONE_D + '"/></svg>';

  /* ---------- WhatsApp (contenu.js › whatsapp) ---------- */
  var WA = C.whatsapp || {};
  var waNum = String(WA.numero || '').replace(/[^\d+]/g, '').replace(/^\+/, '').replace(/^0(?=\d{9}$)/, '33');
  var waHref = waNum ? 'https://wa.me/' + waNum + (WA.message ? '?text=' + encodeURIComponent(WA.message) : '') : '';
  var WA_ICON = '<svg class="wa__icon" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path class="wa__bubble" d="M3.4 20.6l1.3-4.4A8.6 8.6 0 1 1 8.8 19.4z"/>' +
    '<path class="wa__phone" transform="translate(7.4 6.9) scale(.39)" d="' + PHONE_D + '"/></svg>';

  /* ---------- En-tête ---------- */
  var header =
    '<a class="skip" href="#contenu">Aller au contenu</a>' +
    '<div class="loader" aria-hidden="true">' +
      '<div class="loader__card"><div class="loader__inner"><div class="loader__back"></div>' +
      '<div class="loader__front"><b>A</b><i>&#9824;&#xFE0E;</i></div></div></div>' +
      '<p class="loader__word"><span>Philibert Le Magicien</span></p>' +
    '</div>' +
    '<div class="progress" aria-hidden="true"><span></span></div>' +
    '<div class="cursor" aria-hidden="true"><span class="cursor__ring"></span></div>' +
    '<header class="nav" id="nav">' +
      '<div class="container nav__inner">' +
        brand() + LANG_BTN +
        '<nav class="nav__links" aria-label="Navigation principale">' + navLinks() + '</nav>' +
        '<div class="nav__cta"><a href="contact.html" class="btn btn--primary btn--sm magnetic">Demander un devis</a></div>' +
        '<button class="burger" type="button" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="mobile-menu"><span></span><span></span></button>' +
      '</div>' +
    '</header>' +
    '<div class="mobile-menu" id="mobile-menu" aria-hidden="true">' +
      '<nav class="container mobile-menu__links" aria-label="Menu mobile">' + navLinks('mobile') + '</nav>' +
      '<div class="container mobile-menu__cta">' +
        '<a href="contact.html" class="btn btn--primary">Demander un devis</a>' +
        (tel ? '<a href="' + telHref + '" class="btn btn--ghost">Appeler le ' + esc(tel) + '</a>' : '') +
      '</div>' +
    '</div>';

  if (me) me.insertAdjacentHTML('afterend', header);

  /* ---------- Pied de page ---------- */
  function social() {
    var R = C.reseaux || {};
    var names = { instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube', tiktok: 'TikTok', linkedin: 'LinkedIn' };
    var out = Object.keys(names).filter(function (k) { return R[k]; }).map(function (k) {
      return '<li><a href="' + esc(R[k]) + '" target="_blank" rel="noopener">' + names[k] + '</a></li>';
    });
    return out.join('');
  }

  function renderFooter(before) {
    var zones = (C.zones || []).map(function (z) {
      var nom = typeof z === 'string' ? z : z.nom;
      return z.page ? '<li><a href="' + esc(z.page) + '">' + esc(nom) + '</a></li>' : '<li>' + esc(nom) + '</li>';
    }).join('');
    var soc = social();
    var footer =
      '<footer class="footer">' +
        '<div class="container footer__grid">' +
          '<div class="footer__brand">' + brand() +
            '<p>Magie close-up, mentalisme et pickpocket pour les événements d’entreprise et les célébrations privées.</p>' +
            (C.chiffres && C.chiffres.noteGoogle ? '<a class="footer__rating" href="' + esc(C.avisGoogle || '#') + '"' + (C.avisGoogle ? ' target="_blank" rel="noopener"' : '') + '><span aria-hidden="true">★★★★★</span> ' + String(C.chiffres.noteGoogle).replace('.', ',') + '/5 sur Google' + (C.chiffres.nombreAvis ? ' · ' + C.chiffres.nombreAvis + ' avis' : '') + '</a>' : '') +
            '<a class="btn btn--primary btn--sm" href="contact.html">Demander un devis' + ARROW + '</a>' +
          '</div>' +
          '<div><p class="footer__title">Navigation</p><ul>' +
            NAV.map(function (n) { return '<li><a href="' + n.href + '">' + n.label + '</a></li>'; }).join('') +
          '</ul></div>' +
          '<div><p class="footer__title">Intervient en</p><ul class="footer__zones">' + zones +
            '<li class="footer__muted">et partout en France selon les projets</li></ul></div>' +
          '<div><p class="footer__title">Contact</p><ul>' +
            (tel ? '<li><a href="' + telHref + '">' + esc(tel) + '</a></li>' : '') +
            (mail ? '<li><a href="mailto:' + esc(mail) + '">' + esc(mail) + '</a></li>' : '') +
            (waHref ? '<li><a href="' + esc(waHref) + '" target="_blank" rel="noopener">WhatsApp</a></li>' : '') +
            (C.laisserAvis ? '<li><a href="' + esc(C.laisserAvis) + '" target="_blank" rel="noopener">Laisser un avis Google</a></li>' : '') +
          '</ul>' +
          (soc ? '<p class="footer__title footer__title--gap">Suivre</p><ul>' + soc + '</ul>' : '') +
          '</div>' +
        '</div>' +
        '<div class="container footer__bottom">' +
          '<p>© <span id="year">2026</span> Philibert Le Magicien. Tous droits réservés.</p>' +
          '<p><a href="mentions-legales.html">Mentions légales</a> · <a href="confidentialite.html">Politique de confidentialité</a> · <a href="cookies.html">Cookies</a> · <button type="button" class="footer__link-btn" data-consent-open>Gérer mes cookies</button></p>' +
        '</div>' +
        '<div class="footer__giant" aria-hidden="true"><span>Philibert</span></div>' +
      '</footer>';

    var extras = '';
    if (page !== 'contact') {
      extras += '<div class="mcta" id="mcta"><a href="contact.html" class="btn btn--primary">Demander un devis</a>' +
        (tel ? '<a href="' + telHref + '" class="icon-btn icon-btn--lg" aria-label="Appeler le ' + esc(tel) + '">' + PHONE + '</a>' : '') + '</div>';
    }
    /* Bouton WhatsApp flottant (après la barre mobile : il remonte quand elle apparaît) */
    if (waHref) {
      extras += '<a class="wa" href="' + esc(waHref) + '" target="_blank" rel="noopener" aria-label="Écrire à Philibert sur WhatsApp">' +
        WA_ICON + '<span class="wa__label">WhatsApp</span></a>';
    }
    extras +=
      '<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Visionneuse de photos" aria-hidden="true">' +
        '<div class="lightbox__backdrop" data-close></div>' +
        '<figure class="lightbox__stage"><div class="lightbox__media" id="lb-media"></div><figcaption class="lightbox__caption" id="lb-caption"></figcaption></figure>' +
        '<button class="icon-btn lightbox__close" type="button" data-close aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>' +
        '<button class="icon-btn lightbox__prev" type="button" id="lb-prev" aria-label="Photo précédente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button>' +
        '<button class="icon-btn lightbox__next" type="button" id="lb-next" aria-label="Photo suivante"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button>' +
        '<p class="lightbox__count" id="lb-count"></p>' +
      '</div>';
    /* Fenêtre du teaser YouTube (seulement si un lien est renseigné) */
    if (C.teaser && C.teaser.youtube) {
      extras +=
        '<div class="vmodal" id="teaser-modal" role="dialog" aria-modal="true" aria-label="' + esc(C.teaser.titre || 'Teaser') + '" aria-hidden="true">' +
          '<div class="vmodal__backdrop" data-close></div>' +
          '<div class="vmodal__frame" id="teaser-frame"></div>' +
          '<p class="vmodal__note">Lecture via YouTube · <a href="confidentialite.html#cookies">cookies</a></p>' +
          '<button class="icon-btn vmodal__close" type="button" data-close aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>' +
        '</div>';
    }

    var html = footer + extras;
    if (before && before.parentNode) before.insertAdjacentHTML('beforebegin', html);
    else document.body.insertAdjacentHTML('beforeend', html);
  }

  /* =========================================================
     COOKIES : CONSENTEMENT (RGPD) + GOOGLE ANALYTICS 4
     - Rien n'est chargé avant l'accord du visiteur.
     - La bannière n'apparaît que si un service soumis à accord est
       configuré dans contenu.js (Google Analytics ou teaser YouTube).
     - Le choix est gardé 6 mois, puis redemandé.
     ========================================================= */
  var MES = C.mesure || {};
  var gaRaw = String(MES.ga4 || '').trim().toUpperCase();
  var gaId = /^G-[A-Z0-9]{4,}$/.test(gaRaw) ? gaRaw : '';
  var hasYT = !!(C.teaser && C.teaser.youtube);
  var CKEY = 'pm-consentement';
  var CMAX = 1000 * 60 * 60 * 24 * 182;
  var choice = null;
  try {
    var saved = JSON.parse(localStorage.getItem(CKEY) || 'null');
    if (saved && saved.v === 1 && Date.now() - saved.t < CMAX) choice = saved;
  } catch (e) { /* stockage indisponible : on redemandera */ }
  var ccListeners = [];
  var needsConsent = !!(gaId || hasYT);

  function granted(cat) { return !!(choice && choice[cat]); }

  /* Google Analytics 4 : chargé uniquement après accord « statistiques » */
  var gaLoaded = false;
  function loadGA() {
    if (gaLoaded || !gaId || !granted('stats')) return;
    gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    window.gtag('js', new Date());
    /* Cookies limités à 13 mois (recommandation CNIL), sans signaux publicitaires */
    window.gtag('config', gaId, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 60 * 60 * 24 * 395 });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gaId);
    document.head.appendChild(s);
  }
  /* Efface les cookies Google Analytics (retrait du consentement) */
  function clearGA() {
    if (gaId) window['ga-disable-' + gaId] = true;
    var host = location.hostname;
    var parts = host.split('.');
    var domains = ['', host, '.' + host];
    if (parts.length > 1) domains.push('.' + parts.slice(-2).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^_ga/.test(name)) return;
      domains.forEach(function (d) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  /* Suivi des actions commerciales (uniquement si GA est actif) — jamais de données personnelles */
  function track(name, params) {
    if (gaLoaded && window.gtag) window.gtag('event', name, params || {});
  }
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('a[href], [data-teaser-open], [data-teaser-card]') : null;
    if (!el) return;
    var href = el.getAttribute('href') || '';
    var where = el.closest('.nav, .mobile-menu') ? 'menu' : el.closest('.footer') ? 'pied_de_page' : el.closest('.mcta') ? 'barre_mobile'
      : el.closest('.wa') ? 'bouton_flottant' : el.closest('.hero, .page-head') ? 'haut_de_page' : (page || 'page');
    if (/^tel:/.test(href)) track('clic_telephone', { emplacement: where });
    else if (/wa\.me\//.test(href)) track('clic_whatsapp', { emplacement: where });
    else if (/^mailto:/.test(href)) track('clic_email', { emplacement: where });
    else if (el.hasAttribute('data-teaser-open') || el.hasAttribute('data-teaser-card')) track('voir_teaser', { emplacement: where });
    else if (/(^|\/)contact\.html/.test(href)) track('clic_devis', { emplacement: where });
  }, true);

  /* Bannière et panneau de préférences */
  var CC_TXT = [];
  if (gaId) CC_TXT.push('Google Analytics, pour mesurer la fréquentation du site');
  if (hasYT) CC_TXT.push('YouTube, pour diffuser le teaser vidéo');
  var X_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  function row(cat, title, text) {
    return '<label class="ccp__row"><span class="ccp__txt"><b>' + title + '</b><span>' + text + '</span></span>' +
      '<span class="ccp__switch"><input type="checkbox" data-ccp="' + cat + '"><i aria-hidden="true"></i></span></label>';
  }
  var ccHTML =
    '<div class="cc" id="cc" role="region" aria-label="Gestion des cookies" hidden>' +
      '<p class="cc__title">Cookies, en toute transparence</p>' +
      '<p class="cc__text">Avec votre accord, ce site utilise ' + CC_TXT.join(', et ') + (CC_TXT.length > 1 ? '. Ils attendent' : '. Il attend') + ' votre choix, que vous pouvez modifier à tout moment. <a href="cookies.html">En savoir plus</a></p>' +
      '<div class="cc__actions">' +
        '<button type="button" class="btn btn--ghost btn--sm" data-cc="refuse">Tout refuser</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-cc="accept">Tout accepter</button>' +
        '<button type="button" class="cc__link" data-cc="custom">Personnaliser</button>' +
      '</div>' +
    '</div>' +
    '<div class="ccp" id="ccp" role="dialog" aria-modal="true" aria-labelledby="ccp-title" hidden>' +
      '<div class="ccp__backdrop" data-ccp-close></div>' +
      '<div class="ccp__box">' +
        '<button type="button" class="icon-btn ccp__close" data-ccp-close aria-label="Fermer">' + X_ICON + '</button>' +
        '<p class="ccp__title" id="ccp-title">Vos préférences cookies</p>' +
        '<p class="ccp__intro">Choisissez ce que vous acceptez. Votre choix est conservé 6 mois sur cet appareil.</p>' +
        '<div class="ccp__row ccp__row--fixed"><span class="ccp__txt"><b>Nécessaires</b><span>Mémorisation de vos choix de cookies et de l’animation d’introduction, gardée sur votre appareil.</span></span><span class="ccp__always">Toujours actifs</span></div>' +
        (gaId ? row('stats', 'Mesure d’audience', 'Google Analytics 4 : pages consultées, provenance des visites, type d’appareil. Signaux publicitaires désactivés.') : '') +
        (hasYT ? row('videos', 'Vidéo YouTube', 'Le teaser en fond de page d’accueil et sa lecture en grand. YouTube (Google) peut alors enregistrer des informations dans votre navigateur.') : '') +
        (!needsConsent ? '<p class="ccp__none">Actuellement, ce site fonctionne sans cookie soumis à votre accord.</p>' : '') +
        '<div class="ccp__actions">' +
          (needsConsent ? '<button type="button" class="btn btn--ghost btn--sm" data-cc="refuse">Tout refuser</button><button type="button" class="btn btn--ghost btn--sm" data-cc="accept">Tout accepter</button>' : '') +
          '<button type="button" class="btn btn--primary btn--sm" data-cc="save">' + (needsConsent ? 'Enregistrer mes choix' : 'Fermer') + '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  if (me) me.insertAdjacentHTML('afterend', ccHTML);
  var cc = document.getElementById('cc');
  var ccp = document.getElementById('ccp');
  var ccLastFocus = null;

  function saveChoice(stats, videos) {
    var before = choice;
    choice = { v: 1, t: Date.now(), stats: !!stats && !!gaId, videos: !!videos && hasYT };
    try { localStorage.setItem(CKEY, JSON.stringify(choice)); } catch (e) { /* rien */ }
    if (cc) cc.hidden = true;
    closePanel();
    /* Un accord retiré : on efface et on recharge pour tout couper proprement */
    if (before && ((before.stats && !choice.stats) || (before.videos && !choice.videos))) {
      clearGA();
      location.reload();
      return;
    }
    loadGA();
    ccListeners.forEach(function (fn) { try { fn(choice); } catch (e) { /* rien */ } });
  }
  function openPanel() {
    if (!ccp) return;
    ccLastFocus = document.activeElement;
    Array.prototype.forEach.call(ccp.querySelectorAll('[data-ccp]'), function (i) { i.checked = granted(i.getAttribute('data-ccp')); });
    ccp.hidden = false;
    requestAnimationFrame(function () { ccp.classList.add('is-open'); });
    document.documentElement.classList.add('lb-open');
    setTimeout(function () { var b = ccp.querySelector('.ccp__close'); if (b) b.focus(); }, 60);
  }
  function closePanel() {
    if (!ccp || ccp.hidden) return;
    ccp.classList.remove('is-open');
    document.documentElement.classList.remove('lb-open');
    setTimeout(function () { ccp.hidden = true; }, 300);
    if (ccLastFocus && ccLastFocus.focus) ccLastFocus.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-cc], [data-ccp-close], [data-consent-open]') : null;
    if (!t) return;
    if (t.hasAttribute('data-consent-open')) { e.preventDefault(); openPanel(); return; }
    if (t.hasAttribute('data-ccp-close')) { closePanel(); return; }
    var a = t.getAttribute('data-cc');
    if (a === 'accept') saveChoice(true, true);
    else if (a === 'refuse') saveChoice(false, false);
    else if (a === 'custom') openPanel();
    else if (a === 'save') {
      if (!needsConsent) { closePanel(); return; }
      var s = ccp.querySelector('[data-ccp="stats"]');
      var v = ccp.querySelector('[data-ccp="videos"]');
      saveChoice(s && s.checked, v && v.checked);
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });

  /* Première visite (ou choix expiré) : la bannière s'affiche, après l'intro */
  if (needsConsent && !choice && cc) {
    var firstVisit = true;
    try { firstVisit = !sessionStorage.getItem('intro-vue'); } catch (e) { /* rien */ }
    setTimeout(function () { cc.hidden = false; requestAnimationFrame(function () { cc.classList.add('is-in'); }); }, firstVisit ? 1900 : 500);
  }
  loadGA();

  window.SITE = {
    NAV: NAV, page: page, renderFooter: renderFooter, telHref: telHref, waHref: waHref,
    track: track, lang: LANG,
    consent: {
      granted: granted,
      chosen: function () { return !!choice; },
      needed: needsConsent,
      services: { stats: !!gaId, videos: hasYT },
      open: openPanel,
      onChange: function (fn) { ccListeners.push(fn); },
      /* accorde une seule catégorie (ex. lancer le teaser) en gardant le reste */
      allow: function (cat) { saveChoice(cat === 'stats' ? true : granted('stats'), cat === 'videos' ? true : granted('videos')); },
    },
  };
})();
