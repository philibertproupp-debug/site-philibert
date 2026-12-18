/* =========================================================================
   CONTENU DU SITE : LOGO, COORDONNÉES, PHOTOS, VIDÉOS, RÉFÉRENCES…
   -------------------------------------------------------------------------
   C'est le SEUL fichier à modifier pour faire vivre le site.

   1. Copiez vos fichiers dans le dossier  images/  (photos, logos)
      ou  videos/  (vidéos MP4).
   2. Indiquez le chemin du fichier entre les apostrophes, par exemple :
        src: 'images/mariage-chateau.jpg'
   3. Enregistrez, puis rechargez la page.

   • Une valeur vide ('') affiche un emplacement élégant « à venir »
     (ou masque l'élément quand c'est précisé).
   • Pour ajouter un élément : copiez une ligne { ... }, collez-la, modifiez-la.
   • Pour supprimer un élément : effacez sa ligne { ... }.
   • Gardez bien les virgules entre les éléments.
   ========================================================================= */

window.CONTENU = {

  /* ---------- Adresse du site en ligne (référencement Google) ---------- */
  site: 'https://philibert-lemagicien.fr',

  /* ---------- Logo (à gauche de « Philibert Le Magicien ») ----------
     Le monogramme « PP » redessiné en vectoriel (net à toutes les tailles).
     Pour changer de logo : déposez le fichier dans images/ et modifiez
     la ligne src ci-dessous. Conseil : version CLAIRE sur fond transparent,
     car la barre de navigation est bleu nuit.                              */
  logo: {
    src: 'images/logo.svg',
    alt: 'Logo Philibert Le Magicien',
    hauteur: 36,                 // hauteur d'affichage en pixels
  },

  /* ---------- Coordonnées ---------- */
  contact: {
    telephone: '07 66 54 40 49',
    email: 'philibertprou.pp@gmail.com',
    /* Adresse d'envoi du formulaire de contact (service gratuit FormSubmit).
       À la toute première demande envoyée, FormSubmit vous écrit pour
       « activer » le formulaire : cliquez sur le lien reçu, c'est tout.     */
    formulaire: 'https://formsubmit.co/ajax/philibertprou.pp@gmail.com',
  },

  /* ---------- Bouton WhatsApp (sur toutes les pages) ----------
     numero  : votre numéro WhatsApp, au format international
     message : texte déjà écrit quand le visiteur ouvre la conversation
     Laissez numero vide pour masquer le bouton.                            */
  whatsapp: {
    numero: '+33 7 66 54 40 49',
    message: 'Bonjour Philibert, je vous contacte depuis votre site internet pour obtenir des renseignements concernant une prestation.',
  },

  /* ---------- CRM privé (Google Sheets) ----------
     Collez ici l'adresse de votre application Google Apps Script
     (elle se termine par /exec — voir _documentation/GUIDE.html).
     Chaque demande de devis est alors rangée dans votre Google Sheets privé
     et vous recevez un e-mail. Tant que c'est vide, les demandes arrivent
     par e-mail via le formulaire ci-dessus (FormSubmit).                    */
  crm: {
    url: '',
  },

  /* ---------- Statistiques (Google Analytics 4) ----------
     Collez votre « ID de mesure » GA4 (il commence par G-), par exemple :
       ga4: 'G-AB12CD34EF'
     Cet identifiant est public par nature : il n'est pas secret.
     Google Analytics ne se lance QUE si le visiteur l'accepte dans la
     bannière cookies. Tant que c'est vide, aucune statistique n'est collectée. */
  mesure: {
    ga4: 'G-8V9PB2CBBY',
  },

  /* ---------- Avis Google (fiche « Philibert Magicien ») ----------
     avisGoogle  : lien pour LIRE vos avis
     laisserAvis : lien pour DÉPOSER un avis (le visiteur se connecte à Google)
     Tant qu'un lien est vide, le bouton correspondant reste masqué.        */
  avisGoogle: 'https://www.google.com/maps/search/?api=1&query=Philibert%20Magicien&query_place_id=ChIJCTWooubHbKsRjgXfrTFNhy4',
  laisserAvis: 'https://search.google.com/local/writereview?placeid=ChIJCTWooubHbKsRjgXfrTFNhy4',

  /* ---------- Chiffres clés (uniquement des chiffres réels) ---------- */
  chiffres: {
    annees: 9,               // années d'expérience
    evenements: 200,         // affiché « 200+ »
    vues: 1000000,           // vues sur les réseaux sociaux, affiché « 1 M+ »
    objetsSubtilises: 400,   // objets subtilisés (et rendus !), affiché « 400+ »
    objetsNonRendus: 0,      // objet jamais rendu
    noteGoogle: 5,           // étoiles sur Google
    nombreAvis: 26,          // nombre d'avis Google (à mettre à jour de temps en temps)
  },

  /* ---------- Zones d'intervention régulières ----------
     Chaque zone devient un bouton qui mène à sa page dédiée.               */
  zones: [
    { nom: 'Alsace',                page: 'magicien-alsace.html' },
    { nom: 'Loire-Atlantique',      page: 'magicien-loire-atlantique.html' },
    { nom: 'Normandie',             page: 'magicien-normandie.html' },
    { nom: 'Île-de-France',         page: 'magicien-ile-de-france.html' },
    { nom: 'La Baule et sa région', page: 'magicien-la-baule.html' },
  ],

  /* ---------- Réseaux sociaux (laisser vide pour masquer) ---------- */
  reseaux: {
    instagram: 'https://www.instagram.com/philibert_lemagicien',
    linkedin: 'https://fr.linkedin.com/in/philibert-prou-le-magicien',
    facebook: '',
    youtube: '',
    tiktok: '',
  },

  /* ---------- Teaser vidéo (YouTube) ----------
     Collez le lien de votre vidéo YouTube entre les apostrophes, par exemple :
       youtube: 'https://www.youtube.com/watch?v=XXXXXXXXXXX'   (ou un lien youtu.be)
     • À l'accueil, le teaser défile en fond, sans le son, à la place de la photo.
     • Les boutons « Voir le teaser » le lancent en grand, avec le son.
     debut / fin : facultatif, en secondes — le passage qui tourne en boucle
                   en fond d'accueil (0 = toute la vidéo).
     enFond      : mettez false pour garder la photo en fond d'accueil.
     Tant que le lien est vide, la photo reste affichée et les boutons
     « Voir le teaser » sont masqués.                                         */
  teaser: {
    youtube: '',
    titre: 'Le teaser',
    debut: 0,
    fin: 0,
    enFond: true,
  },

  /* ---------- Accueil : grande photo plein écran ----------
     Photo actuelle : Philibert et la montre subtilisée (choisie le 4 décembre 2026).
       image        → version ORDINATEUR, horizontale (idéal : 2400 × 1350 px)
       imageMobile  → version TÉLÉPHONE, verticale  (idéal : 1080 × 1920 px)
     S'il n'y en a qu'une, elle sert pour les deux. L'ancienne photo (la foule
     en concert) est rangée dans _documentation/anciennes-photos.
     Elle reste affichée le temps que le teaser se charge.
     cadrage : partie de la photo à garder visible ('center', 'top', '30% 20%'…)
     video   : facultatif, une courte vidéo MP4 sans son (dossier videos/),
               plus légère que YouTube : elle remplace alors le teaser en fond. */
  accueil: {
    image: 'images/accueil-video.jpg',          // 1re image de la vidéo (affichée le temps qu'elle charge)
    imageMobile: 'images/pickpocket-montre.jpg',
    cadrage: 'center',
    cadrageMobile: '76% 50%',                   // téléphone : la photo imageMobile remplace la vidéo
    video: 'videos/accueil.mp4',                // vidéo d'accueil sans son (18 déc. 2026)
    // Pour revenir à la photo : video: '', image: 'images/accueil-montre.jpg', cadrage: '100% 30%', cadrageMobile: '76% 50%'
  },

  /* ---------- Photos (ou courtes vidéos) des prestations ----------
     Une photo : { image: 'images/close-up.jpg', cadrage: '50% 30%' }
     Une vidéo d'ambiance : { video: 'videos/close-up.mp4', image: 'images/close-up.jpg' }
     cadrage : partie de la photo à garder visible (horizontal vertical, en %) */
  prestations: {
    closeup:    { image: 'images/close-up-chateau.jpg',    cadrage: '45% 32%', alt: 'Philibert en close-up lors d’un mariage au château' },
    mentalisme: { image: 'images/mentalisme-terrasse.jpg', cadrage: '45% 18%', alt: 'Philibert en plein numéro de mentalisme en terrasse' },
    pickpocket: { image: 'images/pickpocket-montre.jpg',   cadrage: '55% 38%', alt: 'Philibert montrant une montre subtilisée' },
  },

  /* ---------- Photos des deux univers d'événements ---------- */
  evenements: {
    entreprise: { image: 'images/cocktail-entreprise.jpg', cadrage: '50% 40%', alt: 'Cocktail d’entreprise' },
    prives:     { image: 'images/mariage-chateau.jpg',     cadrage: '50% 50%', alt: 'Réception de mariage dans un château au coucher du soleil' },
  },

  /* ---------- Page « À propos » ---------- */
  portrait: {
    image: 'images/portrait-philibert.jpg',
    cadrage: '50% 12%',
    alt: 'Portrait de Philibert Le Magicien',
  },
  parcours: [                      // photos du parcours
    { src: 'images/carte-en-poche.jpg',          cadrage: '45% 25%', legende: 'Toujours une carte en poche' },
    { src: 'images/magie-coucher-de-soleil.jpg', cadrage: '62% 35%', legende: 'Close-up au coucher du soleil' },
    { src: 'images/anniversaire-entreprise.jpg', cadrage: '50% 40%', legende: 'Au cœur d’un événement d’entreprise' },
  ],

  /* ---------- Galerie photo ----------
     categorie : 'entreprise' | 'prive' | 'closeup' | 'mentalisme' | 'pickpocket' | 'hypnose' | 'reactions'
     format    : 'portrait' (haute) | 'paysage' (large) | 'carre' | 'grand' (grande mise en avant)
     cadrage   : partie de la photo à garder visible (facultatif)
     Les 4 premières photos apparaissent aussi sur la page d'accueil.        */
  galerie: [
    { src: 'images/mariage-chateau.jpg',          categorie: 'prive',      format: 'grand',    cadrage: '50% 50%', legende: 'Mariage au château, à la tombée du jour' },
    { src: 'images/pickpocket-montre.jpg',        categorie: 'pickpocket', format: 'portrait', cadrage: '55% 35%', legende: 'La montre a changé de poignet…' },
    { src: 'images/reaction-surprise.jpg',        categorie: 'reactions',  format: 'portrait', cadrage: '50% 30%', legende: 'L’instant précis de la surprise' },
    { src: 'images/close-up-chateau.jpg',         categorie: 'closeup',    format: 'portrait', cadrage: '40% 30%', legende: 'Close-up au cœur d’un mariage' },
    { src: 'images/cocktail-entreprise.jpg',      categorie: 'entreprise', format: 'carre',    cadrage: '50% 40%', legende: 'Cocktail d’entreprise' },
    { src: 'images/mentalisme-terrasse.jpg',      categorie: 'mentalisme', format: 'portrait', cadrage: '45% 20%', legende: 'Mentalisme en terrasse' },
    { src: 'images/mariage-confettis.jpg',        categorie: 'prive',      format: 'portrait', cadrage: '50% 40%', legende: 'Sortie des mariés' },
    { src: 'images/anniversaire-entreprise.jpg',  categorie: 'entreprise', format: 'carre',    cadrage: '50% 40%', legende: 'Close-up lors d’un anniversaire d’entreprise' },
    { src: 'images/maries-fou-rire.jpg',          categorie: 'prive',      format: 'carre',    cadrage: '45% 40%', legende: 'Fou rire des mariés' },
    { src: 'images/magie-coucher-de-soleil.jpg',  categorie: 'closeup',    format: 'portrait', cadrage: '62% 40%', legende: 'Magie au coucher du soleil' },
    { src: 'images/invite-conquis.jpg',           categorie: 'reactions',  format: 'carre',    cadrage: '50% 30%', legende: 'Un invité conquis' },
    { src: 'images/soiree-restaurant.jpg',        categorie: 'entreprise', format: 'paysage',  cadrage: '50% 50%', legende: 'Soirée en établissement' },
    { src: 'images/carte-en-poche.jpg',           categorie: 'closeup',    format: 'carre',    cadrage: '45% 25%', legende: 'Toujours une carte en poche' },
  ],

  /* ---------- Chiffres insolites (pour sourire) ----------
     Affichés dans « Les chiffres insolites », à côté des objets subtilisés.
     Pour en ajouter : { nombre: 42, texte: 'ce que représente ce chiffre' },
     avant    : facultatif, petit texte devant le nombre (ex. '≈')
     apres    : facultatif, petit texte après le nombre (ex. '+', ' km')    */
  insolites: [
    { nombre: 387,   texte: 'jeux de cartes achetés chaque année' },
    { nombre: 12037, texte: 'fois où un invité lui a demandé de faire disparaître sa femme' },
  ],

  /* ---------- Références professionnelles ----------
     nom         : nom de l'établissement ou de l'organisation
     ville       : facultatif
     lien        : adresse du site officiel (rend la référence cliquable)
     logo        : 'images/logos/nom.png' — image sur fond TRANSPARENT,
                   de préférence déjà en couleur champagne (#D6C3A1).
                   Sans logo, le nom s'affiche en lettres élégantes.
     description : courte description de la collaboration (facultatif)
     publier     : mettez false pour masquer une référence (ex. nom à vérifier) */
  references: [
    { nom: 'SIG Strasbourg',             ville: 'Strasbourg',    lien: 'https://www.sigstrasbourg.fr/',              logo: 'images/logos/sig.png',        description: '' },
    { nom: 'Festival Beauregard',        ville: 'Normandie',     lien: 'https://www.festivalbeauregard.com/',        logo: 'images/logos/beauregard.png', description: '' },
    { nom: 'Gendarmerie nationale',      ville: '',              lien: 'https://www.gendarmerie.interieur.gouv.fr/', logo: 'images/logos/gendarmerie.png',  description: '' },
    { nom: 'Rallye Bretagne Celtique',   ville: 'Bretagne',      lien: '',                                           logo: 'images/logos/celtique.png',     description: '' },
    { nom: 'Rallye du Dauphiné',         ville: 'Dauphiné',      lien: 'https://www.facebook.com/rallyedudauphine/', logo: 'images/logos/dauphine.png',     description: '' },
    { nom: 'Stork Groupe',               ville: '',              lien: '',                                           logo: 'images/logos/stork.png',        description: '' },
    { nom: 'Restaurant Brigitte',        ville: 'La Baule',      lien: 'https://brigittelabaule.fr/',                logo: 'images/logos/brigitte.png',     description: '' },
    { nom: 'Camping-Car de l’Odon',      ville: '',              lien: 'https://www.campingcar-odon.fr/',            logo: 'images/logos/odon.png',         description: '' },
    { nom: 'Institution Saint-Pierre',   ville: 'Caen',          lien: 'https://www.sainte-angele.fr/college-institution-saint-pierre/', logo: 'images/logos/saint-pierre.png', description: '' },
    { nom: 'L’Accès Soir',               ville: 'Caen',          lien: '',                                           logo: 'images/logos/acces-soir.png',   description: '' },
    { nom: 'Le Pion Magique',            ville: 'Caen',          lien: '',                                           logo: 'images/logos/pion-magique.png', description: '' },
    { nom: 'NAÏA',                       ville: 'Saint-Nazaire', lien: 'https://naiarestaurant.fr/',                 logo: 'images/logos/naia.png',       description: '' },
  ],

  /* ---------- Témoignages ----------
     Avis réels repris de la fiche Google « Philibert Magicien »
     (orthographe légèrement corrigée, certains passages raccourcis).
     Pour en ajouter : { texte: '…', nom: 'Prénom N.', contexte: 'Avis Google' },   */
  temoignages: [
    { texte: 'J’ai vu Philibert en action à un mariage, c’était épatant ! Il maîtrise des dizaines de tours plus audacieux les uns que les autres, qui faisaient rire tout le monde à chaque table visitée. Bonne ambiance garantie !', nom: 'Côme R.', contexte: 'Mariage · Avis Google' },
    { texte: 'Philibert est un magicien incroyable qui a animé notre soirée avec ses tours bluffants ! Super sympa, drôle et vraiment doué. Il a réussi à surprendre tout le monde. Si vous cherchez quelqu’un pour ajouter de la magie à votre soirée, foncez !', nom: 'Bertille A.', contexte: 'Soirée · Avis Google' },
    { texte: 'Un magicien ultra talentueux, passionné et vraiment fort dans ce qu’il fait. Entre la magie, l’hypnose et tout ce qu’il propose, c’est vraiment dingue à voir. Je recommande à 100 %.', nom: 'Iseult N.', contexte: 'Avis Google' },
    { texte: 'Une personne vraiment remarquable, qui prend son temps avec chaque invité. Il a su montrer encore plus que ce que j’attendais. Si vous hésitez encore à prendre un magicien : prenez-le les yeux fermés.', nom: 'Daniel T.', contexte: 'Avis Google' },
    { texte: 'Super moment avec Philibert, contact très facile. Très bon magicien, très bluffant, j’ai adoré !', nom: 'Morgan D.', contexte: 'Avis Google' },
  ],

  /* ---------- Rencontres avec des personnalités ----------
     Uniquement avec l'autorisation des personnes (nom ET photo).
     La rubrique reste masquée tant qu'aucune rencontre n'a « autorise: true ».
     Exemple : { nom: 'Prénom Nom', photo: 'images/rencontre-1.jpg', legende: 'Contexte de la rencontre', autorise: true },  */
  rencontres: [
  ],
};
