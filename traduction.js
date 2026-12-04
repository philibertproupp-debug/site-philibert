/* =========================================================
   PHILIBERT LE MAGICIEN — VERSION ANGLAISE (bouton FR / EN)
   Le site est écrit en français. Quand un visiteur choisit EN,
   ce fichier remplace chaque texte français par sa traduction
   ci-dessous. Les avis Google restent dans leur langue d'origine,
   et les pages légales restent en français.

   Modifier une traduction : cherchez la phrase française exacte
   (à gauche) et changez la phrase anglaise (à droite).
   Si vous modifiez un texte français du site, ajoutez ici sa
   nouvelle traduction ; sinon il reste affiché en français.
   ========================================================= */
(function () {
  'use strict';

  var SITE = window.SITE || {};
  var lang = SITE.lang || 'fr';

  /* ---------- Bouton FR / EN (en haut à gauche) ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-lang-toggle]') : null;
    if (!b) return;
    e.preventDefault();
    var next = lang === 'en' ? 'fr' : 'en';
    try { localStorage.setItem('pm-langue', next); } catch (err) { /* stockage indisponible */ }
    var url = location.href.replace(/([?&])lang=(en|fr)(&|$)/, function (m, a, l, c) { return c ? a : ''; }).replace(/[?&]$/, '');
    if (url !== location.href) location.replace(url + (url.indexOf('?') > -1 ? '&' : '?') + 'lang=' + next);
    else location.reload();
  });

  if (lang !== 'en') return;

  var EN = {
    "* Champs obligatoires. Vos données servent uniquement à traiter votre demande.": "* Required fields. Your data is used only to handle your request.",
    ", elle est déjà rédigée": ", it is already written",
    ". Philibert répond aussi au": ". Philibert also answers on",
    "01 · Entreprise": "01 · Corporate",
    "02 · Privé": "02 · Private",
    "5 étoiles sur Google": "5 stars on Google",
    "9 ans, 200+ événements": "9 years, 200+ events",
    "Accessible": "Approachable",
    "Accueil": "Home",
    "Actuellement, ce site fonctionne sans cookie soumis à votre accord.": "This site currently uses only essential storage.",
    "Aller au contenu": "Skip to content",
    "Animation en établissement (restaurant, bar…)": "Entertainment in a venue (restaurant, bar…)",
    "Animations en établissements": "Entertainment in venues",
    "Anniversaire": "Birthday",
    "Anniversaires": "Birthdays",
    "Après neuf années de pratique et plus de 200 événements, Philibert Le Magicien propose aujourd’hui des expériences mêlant magie rapprochée, mentalisme et pickpocket. Il est également hypnotiseur de spectacle diplômé.": "After nine years of practice and more than 200 events, Philibert Le Magicien now offers experiences blending close-up magic, mentalism and pickpocketing. He is also a qualified stage hypnotist.",
    "Attentif à chaque invité": "Attentive to every guest",
    "Au cœur d’un événement d’entreprise": "At the heart of a corporate event",
    "Au fil des années, il développe sa technique, affine son approche et transforme progressivement cette passion en activité professionnelle.": "Over the years, he developed his technique, refined his approach and gradually turned this passion into his profession.",
    "Aujourd’hui": "Today",
    "Autre": "Other",
    "Autres zones d’intervention": "Other areas covered",
    "Avec votre accord, ce site utilise Google Analytics, pour mesurer la fréquentation du site, et YouTube, pour diffuser le teaser vidéo. Ils attendent votre choix, que vous pouvez modifier à tout moment.": "With your consent, this site uses Google Analytics to measure site traffic, and YouTube to play the video teaser. They wait for your choice, which you can change at any time.",
    "Avec votre accord, ce site utilise Google Analytics, pour mesurer la fréquentation du site. Il attend votre choix, que vous pouvez modifier à tout moment.": "With your consent, this site uses Google Analytics to measure site traffic. It waits for your choice, which you can change at any time.",
    "Avec votre accord, ce site utilise YouTube, pour diffuser le teaser vidéo. Il attend votre choix, que vous pouvez modifier à tout moment.": "With your consent, this site uses YouTube to play the video teaser. It waits for your choice, which you can change at any time.",
    "Avis Google": "Google reviews",
    "Avis précédent": "Previous review",
    "Avis suivant": "Next review",
    "Bouche-à-oreille": "Word of mouth",
    "Bretagne": "Brittany",
    "Budget envisagé (facultatif)": "Planned budget (optional)",
    "Caen, Rouen, la côte normande…": "Caen, Rouen, the Normandy coast…",
    "Cartes, pièces, objets empruntés : Philibert réalise ses effets à quelques centimètres des yeux des invités, et souvent directement dans leurs mains. Une magie de proximité, élégante et interactive, qui s’adapte à chaque groupe.": "Cards, coins, borrowed objects: Philibert performs his effects inches from the guests’ eyes, and often right in their hands. Intimate, elegant and interactive magic that adapts to every group.",
    "Chiffres clés": "Key figures",
    "Choisir un avis": "Choose a review",
    "Choisir un témoignage": "Choose a testimonial",
    "Choisir…": "Choose…",
    "Choisissez": "Choose",
    "Choisissez ce que vous acceptez. Votre choix est conservé 6 mois sur cet appareil.": "Choose what you accept. Your choice is kept for 6 months on this device.",
    "Close-up au coucher du soleil": "Close-up at sunset",
    "Close-up au cœur d’un mariage": "Close-up in the middle of a wedding",
    "Close-up lors d’un anniversaire d’entreprise": "Close-up at a company anniversary",
    "Cocktail d’entreprise": "Corporate cocktail party",
    "Cocktail ou réception": "Cocktail or reception",
    "Cocktails et réceptions": "Cocktails and receptions",
    "Comment Philibert intervient": "How Philibert performs",
    "Comment avez-vous connu Philibert ?": "How did you hear about Philibert?",
    "Comment réserver une date ?": "How do I book a date?",
    "Comment se déroule une prestation ?": "How does a performance work?",
    "Concentrez-vous sur votre carte. Visualisez-la… intensément.": "Focus on your card. Picture it… intensely.",
    "Cookies, en toute transparence": "Cookies, in full transparency",
    "Célébrations": "Celebrations",
    "Célébrations particulières": "Special celebrations",
    "C’est fait, je l’ai en tête": "Done, I’ve got it in mind",
    "Date de l’événement": "Event date",
    "De Caen à Rouen, jusqu’à la côte normande, Philibert fait vivre à vos invités une magie de proximité : des effets réalisés à quelques centimètres des yeux, souvent dans leurs propres mains.": "From Caen to Rouen and all the way to the Normandy coast, Philibert gives your guests up-close magic: effects performed just inches from their eyes, often right in their own hands.",
    "De La Baule à Guérande, en passant par Pornichet et Le Pouliguen, Philibert fait vivre à vos invités une magie de proximité : des effets réalisés à quelques centimètres des yeux, souvent dans leurs propres mains.": "From La Baule to Guérande, by way of Pornichet and Le Pouliguen, Philibert gives your guests up-close magic: effects performed just inches from their eyes, often right in their own hands.",
    "De Nantes à Saint-Nazaire, jusqu’aux stations de la côte, Philibert fait vivre à vos invités une magie de proximité : des effets réalisés à quelques centimètres des yeux, souvent dans leurs propres mains.": "From Nantes to Saint-Nazaire and all the way to the seaside resorts, Philibert gives your guests up-close magic: effects performed just inches from their eyes, often right in their own hands.",
    "De Strasbourg à Mulhouse, en passant par Colmar, Philibert fait vivre à vos invités une magie de proximité : des effets réalisés à quelques centimètres des yeux, souvent dans leurs propres mains.": "From Strasbourg to Mulhouse, by way of Colmar, Philibert gives your guests up-close magic: effects performed just inches from their eyes, often right in their own hands.",
    "De votre idée au moment magique,": "From your idea to the magic moment,",
    "Demande de devis": "Quote request",
    "Demander un devis": "Request a quote",
    "Demandez votre devis à Philibert Le Magicien par formulaire, au 07 66 54 40 49 ou sur WhatsApp. Réponse rapide, déplacements partout en France.": "Request your quote from Philibert Le Magicien via the form, on 07 66 54 40 49 or on WhatsApp. Quick reply, travel throughout France.",
    "Dernière étape :": "Last step:",
    "Derrière le magicien,": "Behind the magician,",
    "Des effets réalisés à quelques centimètres des yeux, souvent dans les mains des invités.": "Effects performed just inches from their eyes, often right in your guests’ hands.",
    "Des instants": "Moments",
    "Deux univers,": "Two worlds,",
    "Deviner une pensée, prédire un choix : des expériences troublantes en petit comité.": "Reading a thought, predicting a choice: baffling experiences in small groups.",
    "Deviner une pensée, prédire un choix, révéler un détail que personne n’a confié : des expériences troublantes, vécues en petit comité, qui laissent les invités sans voix… et pleins de questions.": "Reading a thought, predicting a choice, revealing a detail nobody shared: baffling experiences, lived in small groups, that leave guests speechless… and full of questions.",
    "Devis magicien pour votre événement | Philibert Le Magicien": "Magician quote for your event | Philibert Le Magicien",
    "Du dîner intime à la grande réception : la durée de la prestation s’ajuste au nombre d’invités, pour que chacun vive son moment de magie.": "From an intimate dinner to a large reception: the length of the performance adjusts to the number of guests, so everyone gets their moment of magic.",
    "Découvrir": "Discover",
    "Découvrir les prestations": "Discover the performances",
    "Découvrir son histoire": "Discover his story",
    "Défiler": "Scroll",
    "Défiler vers la suite": "Scroll down",
    "Déroulement": "How it works",
    "E-mail": "Email",
    "E-mail *": "Email *",
    "Emplacement photo plein écran": "Full-screen photo area",
    "En Alsace, il a notamment collaboré avec": "In Alsace, he has notably worked with",
    "En Loire-Atlantique, il a notamment collaboré avec": "In Loire-Atlantique, he has notably worked with",
    "En Normandie, il a notamment collaboré avec": "In Normandy, he has notably worked with",
    "En coulisses": "Behind the scenes",
    "En déambulation, de groupe en groupe": "Strolling, from group to group",
    "En images": "In pictures",
    "En le lançant, vous acceptez que YouTube (Google) enregistre des informations dans votre navigateur.": "By playing it, you agree that YouTube (Google) may store information in your browser.",
    "En savoir plus": "Learn more",
    "Enregistrer mes choix": "Save my choices",
    "Ensuite": "Then",
    "Entreprise": "Corporate",
    "Entreprise ou": "Corporate event or",
    "Entreprises, institutions": "Companies, institutions",
    "Entreprises, institutions, festivals, restaurants : quelques-unes des organisations avec lesquelles Philibert a collaboré.": "Companies, institutions, festivals, restaurants: some of the organisations Philibert has worked with.",
    "Envoi en cours…": "Sending…",
    "Envoyer ma demande": "Send my request",
    "Envoyer une autre demande": "Send another request",
    "Et dans les restaurants et les bars ?": "And in restaurants and bars?",
    "Et maintenant ?": "What’s next?",
    "Et maintenant… regardez bien.": "And now… watch closely.",
    "Expérience et zones d’intervention": "Experience and areas covered",
    "Expérience interactive": "Interactive experience",
    "Expériences en petit groupe": "Small-group experiences",
    "Fermer": "Close",
    "Fermer le menu": "Close menu",
    "Fil d’Ariane": "Breadcrumb",
    "Filtrer la galerie": "Filter the gallery",
    "Fou rire des mariés": "The newlyweds in fits of laughter",
    "Galerie": "Gallery",
    "Gestion des cookies": "Cookie management",
    "Google Analytics 4 : pages consultées, provenance des visites, type d’appareil. Signaux publicitaires désactivés.": "Google Analytics 4: pages viewed, where visits come from, device type. Advertising signals turned off.",
    "Gérer mes cookies": "Manage my cookies",
    "Idéal pendant un cocktail ou une réception": "Perfect during a cocktail hour or reception",
    "Il arrive en avance, en tenue adaptée, puis circule de groupe en groupe en toute discrétion.": "He arrives early, dressed for the occasion, then moves discreetly from group to group.",
    "Il intervient régulièrement en Alsace, en Loire-Atlantique, en Normandie, en Île-de-France, ainsi qu’à La Baule et dans sa région. Il se déplace également partout en France, avec des déplacements organisés selon les projets.": "He regularly performs in Alsace, Loire-Atlantique, Normandy and Île-de-France, as well as in La Baule and the surrounding area. He also travels throughout France, with travel arranged according to each project.",
    "Il suffit de remplir le formulaire ou d’appeler le 07 66 54 40 49. Plus la date est anticipée, plus le choix est large, en particulier pour les mariages et les soirées de fin d’année.": "Simply fill in the form or call 07 66 54 40 49. The earlier you book, the wider the choice, especially for weddings and end-of-year parties.",
    "Ils en parlent": "In their words · reviews in French",
    "Ils font appel à lui pour": "They call on him for",
    "Ils lui ont fait": "They placed",
    "Intervenez-vous dans les hôtels et les palaces ?": "Do you perform in hotels and palace hotels?",
    "Intervient en": "Performs in",
    "Intervient régulièrement en": "Regularly performs in",
    "Je lis dans vos pensées…": "Reading your mind…",
    "J’accepte que mes informations soient utilisées pour répondre à ma demande, conformément à la": "I agree that my information may be used to reply to my request, in accordance with the",
    "J’ai fait disparaître votre carte.": "I made your card vanish.",
    "La Baule et sa région": "La Baule and the surrounding area",
    "La magie,": "Magic,",
    "La montre a changé de poignet…": "The watch has changed wrists…",
    "La passion devient une activité professionnelle.": "The passion becomes a career.",
    "La philosophie": "The philosophy",
    "Laisser un avis": "Leave a review",
    "Laisser un avis Google": "Leave a Google review",
    "Lancer la vidéo": "Play the video",
    "Le déclic": "The spark",
    "Le jeu": "The game",
    "Le jour J": "The big day",
    "Le métier": "The profession",
    "Le parcours": "The journey",
    "Le parcours de Philibert Le Magicien : magicien close-up, mentaliste et pickpocket depuis 2017, plus de 200 événements animés partout en France.": "The story of Philibert Le Magicien: close-up magician, mentalist and pickpocket since 2017, with more than 200 events across France.",
    "Le suivre": "Follow him",
    "Le teaser": "The teaser",
    "Le teaser en fond de page d’accueil et sa lecture en grand. YouTube (Google) peut alors enregistrer des informations dans votre navigateur.": "The teaser playing behind the home page and its full-size playback. YouTube (Google) may then store information in your browser.",
    "Le teaser est hébergé sur YouTube": "The teaser is hosted on YouTube",
    "Lecture de pensées en direct": "Live mind reading",
    "Lecture via YouTube ·": "Played via YouTube ·",
    "Les chiffres": "The offbeat",
    "Les prestations": "The performances",
    "Les souvenirs": "The memories",
    "Lieu (ville)": "Venue (town)",
    "Lire dans les pensées,": "Reading minds,",
    "L’adresse e-mail semble incomplète.": "The email address looks incomplete.",
    "L’apprentissage": "The learning years",
    "L’art de": "The art of",
    "L’impossible,": "The impossible,",
    "L’instant précis de la surprise": "The exact moment of surprise",
    "L’univers": "His world",
    "Magicien close-up, mentaliste et pickpocket pour mariages, soirées d’entreprise et événements privés. Alsace, Loire-Atlantique, Normandie, Paris et toute la France.": "Close-up magician, mentalist and pickpocket for weddings, corporate evenings and private events. Alsace, Loire-Atlantique, Normandy, Paris and all of France.",
    "Magicien en Loire-Atlantique, Nantes et Saint-Nazaire | Philibert Le Magicien": "Magician in Loire-Atlantique, Nantes and Saint-Nazaire | Philibert Le Magicien",
    "Magicien en Loire-Atlantique, de Nantes à Saint-Nazaire, pour mariages, soirées d’entreprise et événements privés : close-up, mentalisme et pickpocket.": "Magician in Loire-Atlantique, from Nantes to Saint-Nazaire, for weddings, corporate evenings and private events: close-up, mentalism and pickpocketing.",
    "Magicien pour mariage, entreprise et soirée privée | Philibert Le Magicien": "Magician for weddings, corporate and private events | Philibert Le Magicien",
    "Magicien · Alsace": "Magician · Alsace",
    "Magicien · La Baule": "Magician · La Baule",
    "Magicien · Loire-Atlantique": "Magician · Loire-Atlantique",
    "Magicien · Normandie": "Magician · Normandy",
    "Magicien · Île-de-France": "Magician · Île-de-France",
    "Magicien à Caen et en Normandie pour mariages, soirées d’entreprise et événements privés : magie close-up, mentalisme et pickpocket.": "Magician in Caen and Normandy for weddings, corporate evenings and private events: close-up magic, mentalism and pickpocketing.",
    "Magicien à Caen et en Normandie | Philibert Le Magicien": "Magician in Caen and Normandy | Philibert Le Magicien",
    "Magicien à La Baule et sur la presqu’île guérandaise | Philibert Le Magicien": "Magician in La Baule and on the Guérande peninsula | Philibert Le Magicien",
    "Magicien à La Baule, Pornichet et Guérande pour mariages, soirées d’entreprise et événements privés : magie close-up, mentalisme et pickpocket.": "Magician in La Baule, Pornichet and Guérande for weddings, corporate evenings and private events: close-up magic, mentalism and pickpocketing.",
    "Magicien à Paris et en Île-de-France pour mariages, soirées d’entreprise et événements privés : magie close-up, mentalisme et pickpocket.": "Magician in Paris and Île-de-France for weddings, corporate evenings and private events: close-up magic, mentalism and pickpocketing.",
    "Magicien à Paris et en Île-de-France | Philibert Le Magicien": "Magician in Paris and Île-de-France | Philibert Le Magicien",
    "Magicien à Strasbourg et en Alsace pour mariages, soirées d’entreprise et événements privés : magie close-up, mentalisme et pickpocket.": "Magician in Strasbourg and Alsace for weddings, corporate evenings and private events: close-up magic, mentalism and pickpocketing.",
    "Magicien à Strasbourg et en Alsace | Philibert Le Magicien": "Magician in Strasbourg and Alsace | Philibert Le Magicien",
    "Magicien événementiel, Philibert mêle magie close-up, mentalisme et pickpocket pour vos événements d’entreprise, vos mariages et vos soirées privées. Des moments inattendus, vécus au plus près de vos invités.": "An event magician, Philibert blends close-up magic, mentalism and pickpocketing for your corporate events, weddings and private parties. Unexpected moments, experienced right alongside your guests.",
    "Magie au coucher du soleil": "Magic at sunset",
    "Magie close-up": "Close-up magic",
    "Magie close-up, mentalisme et pickpocket pour les événements d’entreprise et les célébrations privées.": "Close-up magic, mentalism and pickpocketing for corporate events and private celebrations.",
    "Magie close-up, mentalisme et pickpocket pour vos événements d’entreprise, mariages et soirées privées. Prestations, déroulement et galerie photo.": "Close-up magic, mentalism and pickpocketing for your corporate events, weddings and private parties. Performances, how it works and photo gallery.",
    "Magie close-up, mentalisme et pickpocket. Elles se combinent selon l’ambiance souhaitée : Philibert vous aide à composer le mélange idéal pour vos invités.": "Close-up magic, mentalism and pickpocketing. They can be combined to suit the atmosphere you want: Philibert helps you find the ideal mix for your guests.",
    "Magie rapprochée, mentalisme et pickpocket.": "Close-up magic, mentalism and pickpocketing.",
    "Mariage": "Wedding",
    "Mariage au château, à la tombée du jour": "A château wedding at dusk",
    "Mariages": "Weddings",
    "Mariages, anniversaires, réceptions : Philibert se glisse parmi vos proches pour ajouter de l’émerveillement aux souvenirs de la fête, en laissant toute la lumière à ceux que l’on célèbre.": "Weddings, birthdays, receptions: Philibert slips in among your loved ones to add wonder to the memories of the day, while keeping the spotlight on the people being celebrated.",
    "Mariages, anniversaires, réceptions : de l’émerveillement en plus, en laissant toute la lumière à ceux que l’on célèbre.": "Weddings, birthdays, receptions: an extra touch of wonder, while keeping the spotlight on the people being celebrated.",
    "Mariages, anniversaires, soirées privées, réceptions et célébrations particulières.": "Weddings, birthdays, private parties, receptions and special celebrations.",
    "Mariages, soirées d’entreprise, séminaires, cocktails, restaurants : il passe de groupe en groupe et adapte chaque intervention à l’esprit de votre événement, pour des souvenirs dont vos invités parleront longtemps.": "Weddings, corporate evenings, seminars, cocktails, restaurants: he moves from group to group and tailors each performance to the spirit of your event, creating memories your guests will talk about for a long time.",
    "Mentalisme": "Mentalism",
    "Mentalisme en terrasse": "Mentalism on the terrace",
    "Mentions légales": "Legal notice",
    "Menu mobile": "Mobile menu",
    "Merci de compléter les champs obligatoires (*).": "Please fill in the required fields (*).",
    "Merci d’accepter l’utilisation de vos informations pour pouvoir vous répondre.": "Please accept the use of your information so that Philibert can reply.",
    "Merci, votre demande est envoyée.": "Thank you, your request has been sent.",
    "Mesure d’audience": "Audience measurement",
    "Mémorisation de vos choix de cookies et de l’animation d’introduction, gardée sur votre appareil.": "Remembers your cookie choices and the intro animation, stored on your device.",
    "Nantes, Saint-Nazaire, la côte…": "Nantes, Saint-Nazaire, the coast…",
    "Navigation principale": "Main navigation",
    "Ne pas remplir": "Leave this field empty",
    "Nom et prénom *": "Full name *",
    "Nombre d’invités": "Number of guests",
    "Normandie": "Normandy",
    "Nécessaires": "Necessary",
    "Objets prêtés, cartes signées": "Borrowed objects, signed cards",
    "Objets rendus": "Objects returned",
    "Objets subtilisés": "Objects lifted",
    "Observateur": "Observant",
    "Offrez à vos invités": "Give your guests",
    "Oui, avec plaisir. Hôtels, palaces et lieux de réception : Philibert adapte sa tenue et son approche à l’élégance de chaque lieu.": "Yes, with pleasure. Hotels, palace hotels and reception venues: Philibert adapts his attire and his approach to the elegance of each venue.",
    "Oui, pour une soirée ponctuelle comme pour des rendez-vous réguliers. Philibert passe de table en table, en harmonie avec le service, pour offrir à vos clients un moment dont ils parleront.": "Yes, for a one-off evening as well as for regular appearances. Philibert goes from table to table, in harmony with the service, to give your customers a moment they will talk about.",
    "Ouvrir le menu": "Open menu",
    "Où Philibert intervient-il ?": "Where does Philibert perform?",
    "Paris et toute l’Île-de-France,": "Paris and all of Île-de-France,",
    "Parlons de": "Let’s talk about",
    "Pas encore décidé": "Still deciding",
    "Passionné": "Passionate",
    "Pendant le cocktail ou la réception, il circule parmi les invités et crée des moments de surprise en petit comité, au rythme du programme. Dans les restaurants, les bars et les établissements, il passe de table en table ou au comptoir, en respectant le service, pour une soirée ponctuelle ou des rendez-vous réguliers.": "During the cocktail hour or reception, he mingles with the guests and creates moments of surprise in small groups, in step with the schedule. In restaurants, bars and venues, he goes from table to table or works the bar, in tune with the service, for a one-off evening or regular appearances.",
    "Pendant le cocktail, la réception ou la soirée, Philibert passe de groupe en groupe et s’arrête quelques minutes auprès de chacun. Tout se joue à quelques centimètres des yeux.": "During the cocktail hour, the reception or the party, Philibert moves from group to group and spends a few minutes with each one. Everything happens just inches from their eyes.",
    "Pendant le vin d’honneur, le cocktail ou la soirée, il passe d’un groupe à l’autre et offre à chacun un moment de magie à vivre de tout près. Son intervention s’adapte à votre programme et à vos invités, des plus jeunes aux plus âgés.": "During the drinks reception, the cocktail hour or the party, he moves from one group to the next and offers everyone a moment of magic to experience up close. His performance adapts to your schedule and your guests, from the youngest to the oldest.",
    "Personnaliser": "Customise",
    "Philibert Le Magicien · Magicien événementiel close-up et mentaliste": "Philibert Le Magicien · Event magician, close-up and mentalism",
    "Philibert Le Magicien — Magicien événementiel, close-up et mentaliste": "Philibert Le Magicien — Event magician, close-up and mentalism",
    "Philibert Le Magicien, accueil": "Philibert Le Magicien, home",
    "Philibert Le Magicien. Tous droits réservés.": "Philibert Le Magicien. All rights reserved.",
    "Philibert compose une prestation adaptée à vos invités, à votre timing et à l’esprit de l’événement.": "Philibert designs a performance suited to your guests, your timing and the spirit of the event.",
    "Philibert en close-up lors d’un mariage au château": "Philibert performing close-up at a château wedding",
    "Philibert en plein numéro de mentalisme en terrasse": "Philibert in the middle of a mentalism act on a terrace",
    "Philibert intervient au plus près des invités. Il passe de groupe en groupe pour créer des moments inattendus, en petit comité, là où la magie se vit vraiment.": "Philibert performs right among your guests. He moves from group to group to create unexpected moments in small circles, where magic is truly experienced.",
    "Philibert intervient régulièrement dans ces régions, et partout en France, avec des déplacements organisés selon les projets.": "Philibert regularly performs in these regions, and throughout France, with travel arranged according to each project.",
    "Philibert intervient régulièrement dans les régions suivantes, et se déplace partout en France, avec des déplacements organisés selon les projets.": "Philibert regularly performs in the following regions, and travels throughout France, with travel arranged according to each project.",
    "Philibert montrant une montre subtilisée": "Philibert showing a lifted watch",
    "Philibert vous répond rapidement avec une proposition adaptée.": "Philibert will get back to you quickly with a tailored proposal.",
    "Philibert vous répond rapidement. Pour une date proche, n’hésitez pas à l’appeler.": "Philibert will reply quickly. For a date coming up soon, feel free to call him.",
    "Philibert évolue parmi vos invités pendant le cocktail, la réception ou la soirée. Il partage quelques minutes de magie avec chaque groupe, puis rejoint le suivant, au rythme de votre événement.": "Philibert moves among your guests during the cocktail hour, the reception or the party. He shares a few minutes of magic with each group, then joins the next, in step with your event.",
    "Photo précédente": "Previous photo",
    "Photo suivante": "Next photo",
    "Pickpocket": "Pickpocketing",
    "Politique de confidentialité": "Privacy policy",
    "Portrait de Philibert Le Magicien": "Portrait of Philibert Le Magicien",
    "Pour combien d’invités ?": "For how many guests?",
    "Pour quels événements ?": "Which events?",
    "Pour vos équipes,": "For your teams,",
    "Pour vos équipes, vos clients ou vos proches : découvrez comment Philibert intervient, et ce que vivront vos invités.": "For your teams, your clients or your loved ones: discover how Philibert performs, and what your guests will experience.",
    "Prestation souhaitée": "Preferred performance",
    "Prestations": "Performances",
    "Privé": "Private",
    "Privés": "Private",
    "Professionnel": "Professional",
    "Prédictions troublantes": "Baffling predictions",
    "Puis": "Next",
    "Quelles disciplines peut-il proposer ?": "Which disciplines can he offer?",
    "Quelques": "A few",
    "Quelques images": "A few snapshots",
    "Questions": "Frequently asked",
    "Recherche Google": "Google search",
    "Recommandation d’un lieu ou d’un prestataire": "Recommended by a venue or supplier",
    "Recommencer": "Start again",
    "Rencontres": "Encounters",
    "Restaurants et bars": "Restaurants and bars",
    "Réactions": "Reactions",
    "Réception de mariage dans un château au coucher du soleil": "Wedding reception in a château at sunset",
    "Réception ou célébration privée": "Private reception or celebration",
    "Réceptions": "Receptions",
    "Réduire": "Show less",
    "Références": "Clients",
    "Références et avis clients | Philibert Le Magicien": "Clients and reviews | Philibert Le Magicien",
    "SIG Strasbourg, Festival Beauregard, Gendarmerie nationale, rallyes, restaurants : ils ont fait appel à Philibert Le Magicien. Note de 5/5 sur Google.": "SIG Strasbourg, Festival Beauregard, Gendarmerie nationale, rallies, restaurants: they have all called on Philibert Le Magicien. Rated 5/5 on Google.",
    "Sections de la page": "Page sections",
    "Ses qualités": "His qualities",
    "Soirée en établissement": "An evening in a venue",
    "Soirée privée": "Private party",
    "Soirée professionnelle": "Corporate evening",
    "Soirées privées": "Private parties",
    "Soirées professionnelles": "Corporate evenings",
    "Soirées professionnelles, séminaires, cocktails et réceptions, événements clients et collaborateurs, animations en établissements.": "Corporate evenings, seminars, cocktails and receptions, client and staff events, entertainment in venues.",
    "Soirées, séminaires, cocktails : la magie devient un formidable brise-glace qui rapproche les équipes et marque les clients.": "Evenings, seminars, cocktails: magic becomes a wonderful icebreaker that brings teams together and leaves a lasting impression on clients.",
    "Soirées, séminaires, cocktails : la magie devient un formidable brise-glace. Elle rapproche les équipes, marque les clients et donne à l’événement une touche d’élégance inattendue.": "Evenings, seminars, cocktails: magic becomes a wonderful icebreaker. It brings teams together, impresses clients and gives the event an unexpected touch of elegance.",
    "Son approche repose sur une idée simple : créer des moments inattendus, provoquer l’étonnement et laisser aux invités un souvenir qu’ils n’avaient pas vu venir.": "His approach rests on a simple idea: create unexpected moments, spark amazement and leave guests with a memory they never saw coming.",
    "Son histoire": "His story",
    "Sortie des mariés": "The newlyweds’ exit",
    "Suivre": "Follow",
    "Sur mesure": "Tailor-made",
    "Séminaire": "Seminar",
    "Séminaires": "Seminars",
    "Tester sur vous": "Try it yourself",
    "Testons": "Let’s test",
    "Toujours actifs": "Always active",
    "Toujours une carte en poche": "Always a card in his pocket",
    "Tous les avis sur Google": "All reviews on Google",
    "Tous soigneusement comptés. Ou presque.": "All carefully counted. More or less.",
    "Tout": "All",
    "Tout accepter": "Accept all",
    "Tout commence en 2017, lors d’un baptême. Alors enfant, Philibert découvre la magie grâce à son oncle, lui-même magicien. Une première rencontre avec l’illusion qui va rapidement devenir une véritable passion.": "It all began in 2017, at a christening. Still a child, Philibert discovered magic through his uncle, a magician himself. A first encounter with illusion that would quickly become a true passion.",
    "Tout près. Juste la magie, à quelques centimètres de vos invités, le temps d’un": "Up close. Just magic, a few inches from your guests, for one",
    "Tout refuser": "Refuse all",
    "Toutes les références": "All clients",
    "Trois disciplines,": "Three disciplines,",
    "Type d’événement *": "Event type *",
    "Types d’événements": "Event types",
    "Téléphone": "Phone",
    "Témoignage précédent": "Previous testimonial",
    "Témoignage suivant": "Next testimonial",
    "Un baptême, un oncle magicien, une passion qui naît.": "A christening, a magician uncle, a passion is born.",
    "Un invité conquis": "A guest won over",
    "Un magicien en Alsace,": "A magician in Alsace,",
    "Un magicien en Loire-Atlantique,": "A magician in Loire-Atlantique,",
    "Un magicien en Normandie,": "A magician in Normandy,",
    "Un magicien en Île-de-France,": "A magician in Île-de-France,",
    "Un magicien à La Baule,": "A magician in La Baule,",
    "Un mélange de plusieurs disciplines": "A mix of several disciplines",
    "Un événement en Alsace ?": "An event in Alsace?",
    "Un événement en Loire-Atlantique ?": "An event in Loire-Atlantique?",
    "Un événement en Normandie ?": "An event in Normandy?",
    "Un événement en préparation ?": "An event coming up?",
    "Un événement en Île-de-France ?": "An event in Île-de-France?",
    "Un événement à La Baule ?": "An event in La Baule?",
    "Une date en tête ?": "A date in mind?",
    "Une date, un lieu, une idée : décrivez votre projet, Philibert vous répond rapidement avec une proposition adaptée.": "A date, a venue, an idea: describe your project and Philibert will get back to you quickly with a tailored proposal.",
    "Une montre qui disparaît au détour d’une conversation… puis revient, avec le sourire.": "A watch that vanishes mid-conversation… then comes back, with a smile.",
    "Une montre qui disparaît, un portefeuille qui change de poche… Selon l’occasion, Philibert subtilise les objets avec élégance au détour d’une conversation, puis les rend avec le sourire. Toujours bienveillant, toujours élégant.": "A watch that vanishes, a wallet that changes pockets… Depending on the occasion, Philibert elegantly lifts objects mid-conversation, then hands them back with a smile. Always friendly, always elegant.",
    "Une technique qui se développe, une approche qui s’affine.": "A technique that grows, an approach that sharpens.",
    "Vidéo YouTube": "YouTube video",
    "Visionneuse de photos": "Photo viewer",
    "Vivre ça en vrai": "Experience it for real",
    "Voir la galerie photo": "See the photo gallery",
    "Voir le teaser": "Watch the teaser",
    "Voir les avis": "See the reviews",
    "Voir les prestations": "See the performances",
    "Voir les événements": "See the events",
    "Vos invités repartent avec une histoire à raconter… et parfois une carte signée en poche.": "Your guests leave with a story to tell… and sometimes a signed card in their pocket.",
    "Vos préférences cookies": "Your cookie preferences",
    "Votre magicien en Alsace": "Your magician in Alsace",
    "Votre magicien en Loire-Atlantique": "Your magician in Loire-Atlantique",
    "Votre magicien en Normandie": "Your magician in Normandy",
    "Votre magicien en Île-de-France": "Your magician in Île-de-France",
    "Votre magicien à La Baule": "Your magician in La Baule",
    "Votre messagerie s’ouvre avec la demande pré-remplie.": "Your email app opens with the request already filled in.",
    "Votre projet en quelques mots": "Your project in a few words",
    "Votre événement,": "Your event,",
    "Vous décrivez votre événement : date, lieu, nombre d’invités, ambiance souhaitée.": "You describe your event: date, venue, number of guests, the atmosphere you want.",
    "Vous organisez un événement en Alsace et cherchez un magicien, un mentaliste ou un pickpocket ? Basé à Strasbourg, Philibert intervient régulièrement dans toute la région.": "Planning an event in Alsace and looking for a magician, a mentalist or a pickpocket? Based in Strasbourg, Philibert regularly performs throughout the region.",
    "Vous organisez un événement en Loire-Atlantique et cherchez un magicien, un mentaliste ou un pickpocket ? Philibert intervient régulièrement dans tout le département.": "Planning an event in Loire-Atlantique and looking for a magician, a mentalist or a pickpocket? Philibert regularly performs throughout the department.",
    "Vous organisez un événement en Normandie et cherchez un magicien, un mentaliste ou un pickpocket ? Philibert intervient régulièrement dans toute la région.": "Planning an event in Normandy and looking for a magician, a mentalist or a pickpocket? Philibert regularly performs throughout the region.",
    "Vous organisez un événement à La Baule ou sur la presqu’île guérandaise et cherchez un magicien, un mentaliste ou un pickpocket ? Philibert intervient régulièrement à La Baule et dans sa région.": "Planning an event in La Baule or on the Guérande peninsula and looking for a magician, a mentalist or a pickpocket? Philibert regularly performs in La Baule and the surrounding area.",
    "Vous organisez un événement à Paris ou en Île-de-France et cherchez un magicien, un mentaliste ou un pickpocket ? Philibert intervient régulièrement dans toute la région.": "Planning an event in Paris or Île-de-France and looking for a magician, a mentalist or a pickpocket? Philibert regularly performs throughout the region.",
    "Vu lors d’un événement": "Seen at an event",
    "Vérifiez : elle n’est plus dans le jeu.": "Check: it has left the deck.",
    "Zones d’intervention": "Where he performs",
    "ans": "years",
    "au plus près de vos invités.": "right among your guests.",
    "belles rencontres.": "wonderful encounters.",
    "bien réels.": "captured for real.",
    "comme pour vos proches.": "as well as your loved ones.",
    "confiance.": "their trust in him.",
    "célébration privée.": "private celebration.",
    "du chemin.": "along the way.",
    "d’entreprise.": "for businesses.",
    "d’expérience": "of experience",
    "en quatre temps.": "in four steps.",
    "entre leurs mains.": "in their hands.",
    "envoyez votre demande par e-mail": "send your request by email",
    "et partout en France selon les projets": "and throughout France, depending on the project",
    "et partout en France, avec des déplacements organisés selon les projets.": "and throughout France, with travel arranged according to each project.",
    "et établissements.": "and venues.",
    "fois où un invité lui a demandé de faire disparaître sa femme": "times a guest asked him to make his wife disappear",
    "fréquentes.": "questions.",
    "insolites.": "numbers.",
    "instant suspendu": "suspended moment",
    "jeux de cartes achetés chaque année": "packs of cards bought every year",
    "la magie se déplace.": "the magic travels.",
    "le prochain souvenir.": "the next memory.",
    "l’emprunt discret.": "the discreet borrow.",
    "l’inattendu.": "the unexpected.",
    "mentalement": "in your head",
    "objet jamais rendu": "object never returned",
    "objets subtilisés… et tous rendus": "objects lifted… and every one returned",
    "où chacun redevient un enfant émerveillé.": "when everyone becomes a wide-eyed child again.",
    "politique de confidentialité": "privacy policy",
    "privés.": "for private occasions.",
    "sa prochaine référence.": "his next reference.",
    "trois disciplines.": "three disciplines.",
    "un passionné.": "a true enthusiast.",
    "un seul objectif : l’étonnement.": "one single goal: amazement.",
    "une carte parmi les six. Ne cliquez pas : mémorisez-la, simplement.": "one of the six cards. Keep your hands still: simply memorise it.",
    "votre esprit.": "your mind.",
    "votre événement.": "your event.",
    "vraiment ?": "really?",
    "vues sur les réseaux sociaux": "views on social media",
    "· Avis Google": "· Google review",
    "· Mariage · Avis Google": "· Wedding · Google review",
    "· Soirée · Avis Google": "· Party · Google review",
    "À La Baule, il a notamment collaboré avec": "In La Baule, he has notably worked with",
    "À Paris comme dans toute l’Île-de-France, Philibert fait vivre à vos invités une magie de proximité : des effets réalisés à quelques centimètres des yeux, souvent dans leurs propres mains.": "In Paris and throughout Île-de-France, Philibert gives your guests up-close magic: effects performed just inches from their eyes, often right in their own hands.",
    "À la une": "Featured",
    "À propos": "About",
    "À propos de Philibert, magicien close-up et mentaliste": "About Philibert, close-up magician and mentalist",
    "À votre tour": "Your turn",
    "Échange": "Conversation",
    "Écrire à Philibert sur WhatsApp": "Message Philibert on WhatsApp",
    "Écrivons": "Let’s write",
    "Événement clients ou collaborateurs": "Client or staff event",
    "Événement d’entreprise": "Corporate event",
    "Événements": "Events",
    "Événements clients": "Client events",
    "Événements collaborateurs": "Staff events",
    "Événements d’entreprise": "Corporate events",
    "Événements privés": "Private events",
    "à portée de main.": "right in your hands.",
    "étoiles sur Google": "stars on Google",
    "événements animés": "events performed"
  };

  /* Textes qui contiennent un nombre ou un nom variable */
  var RULES = [
    [/^Appeler le (.+)$/, function (m) { return 'Call ' + m[1]; }],
    [/^Agrandir : (.+)$/, function (m) { return 'Enlarge: ' + (tr(m[1]) || m[1]); }],
    [/^Témoignage (\d+)$/, function (m) { return 'Testimonial ' + m[1]; }],
    [/^Photo · (.+)$/, function (m) { return 'Photo · ' + (tr(m[1]) || m[1]); }],
    [/^sur Google · (\d+) avis$/, function (m) { return 'on Google · ' + m[1] + ' reviews'; }],
    [/^sur Google$/, function () { return 'on Google'; }],
    [/^([\d.,]+)\/5 sur Google · (\d+) avis$/, function (m) { return m[1].replace(',', '.') + '/5 on Google · ' + m[2] + ' reviews'; }],
    [/^([\d.,]+)\/5 sur Google$/, function (m) { return m[1].replace(',', '.') + '/5 on Google'; }],
    [/^Note de ([\d.,]+) sur 5 sur Google, (\d+) avis : lire les avis$/, function (m) { return 'Rated ' + m[1] + ' out of 5 on Google, ' + m[2] + ' reviews: read the reviews'; }],
    [/^Note de ([\d.,]+) sur 5 sur Google : lire les avis$/, function (m) { return 'Rated ' + m[1] + ' out of 5 on Google: read the reviews'; }],
  ];

  var norm = function (s) { return String(s).replace(/\s+/g, ' ').trim(); };
  function tr(s) {
    var k = norm(s);
    if (!k) return null;
    if (Object.prototype.hasOwnProperty.call(EN, k)) return EN[k];
    for (var i = 0; i < RULES.length; i++) {
      var m = k.match(RULES[i][0]);
      if (m) return RULES[i][1](m);
    }
    return null;
  }

  var page = SITE.page || document.body.getAttribute('data-page') || '';
  var LEGAL = { mentions: 1, confidentialite: 1, cookies: 1 };
  var SKIP = 'script,style,noscript,svg,[translate="no"]';
  var ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];

  /* Sur les pages légales, seuls l'en-tête, le pied de page et les fenêtres sont traduits */
  function skip(el) {
    if (!el || (el.closest && el.closest(SKIP))) return true;
    if (LEGAL[page] && el.closest && el.closest('main')) return true;
    return false;
  }
  function doText(n) {
    if (!n.data || !/[A-Za-zÀ-ÿ]/.test(n.data) || skip(n.parentElement)) return;
    var t = tr(n.data);
    if (t == null) return;
    var v = n.data.match(/^\s*/)[0] + t + n.data.match(/\s*$/)[0];
    if (v !== n.data) n.data = v;
  }
  function doEl(el) {
    if (skip(el)) return;
    /* Les choix des listes gardent leur valeur française : la demande reçue par Philibert reste en français */
    if (el.tagName === 'OPTION' && !el.hasAttribute('value')) el.setAttribute('value', norm(el.textContent));
    for (var i = 0; i < ATTRS.length; i++) {
      var v = el.getAttribute(ATTRS[i]);
      if (!v) continue;
      var t = tr(v);
      if (t != null && t !== v) el.setAttribute(ATTRS[i], t);
    }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1) return;
    doEl(root);
    var els = root.getElementsByTagName('*');
    for (var i = 0; i < els.length; i++) doEl(els[i]);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var list = [], n;
    while ((n = w.nextNode())) list.push(n);
    for (var j = 0; j < list.length; j++) doText(list[j]);
  }

  /* Titre de l'onglet et description */
  var tt = tr(document.title);
  if (tt) document.title = tt;
  var md = document.querySelector('meta[name="description"]');
  if (md) { var tm = tr(md.getAttribute('content')); if (tm) md.setAttribute('content', tm); }

  /* Précisions utiles aux visiteurs anglophones */
  function note(html, cls, where, pos) {
    if (!where) return;
    var p = document.createElement('p');
    p.className = cls;
    p.setAttribute('translate', 'no');
    p.innerHTML = html;
    where.insertAdjacentElement(pos || 'afterend', p);
  }
  if (LEGAL[page]) note('This legal information is provided in French.', 'lang-note lang-note--legal', document.querySelector('main .legal'), 'afterbegin');
  if (page === 'contact') note('Good to know: Philibert performs in French. Feel free to write in English.', 'lang-note', document.querySelector('.form__title'));

  walk(document.body);

  /* Contenus ajoutés ou modifiés ensuite par les animations (formulaire, jeu, avis…) */
  if (window.MutationObserver) {
    new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') doEl(m.target);
        else for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  SITE.t = function (s) { return tr(s) || s; };
})();
