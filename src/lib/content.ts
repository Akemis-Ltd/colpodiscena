export interface SiteContentSettings {
  heroEyebrow: string;
  heroTitle: string;
  heroTitleAccent: string;
  heroLead: string;
  heroImage: string;
  heroYoutubeId: string;
  brandSubtitle: string;
  phone: string;
  email: string;
  address: string;
  regions: string;
  instagram: string;
  facebook: string;
  entrepriseTitle: string;
  entrepriseLead: string;
  entrepriseImage: string;
  entreprisePoints: string[];
  soinsTitle: string;
  soinsLead: string;
  soinsImage: string;
  soinsPoints: string[];
  scolaireTitle: string;
  scolaireLead: string;
  scolaireImage: string;
  scolairePoints: string[];
}

export const DEFAULT_SITE_SETTINGS: SiteContentSettings = {
  heroEyebrow: 'Compagnie Colpo Di Scena · Coup de Théâtre',
  heroTitle: 'Le plus petit masque du monde,',
  heroTitleAccent: 'en pleine lumière.',
  heroLead:
    'À la croisée de Shakespeare et du clown contemporain, la Compagnie Colpo Di Scena crée des spectacles tout public, anime des ateliers en Nouvelle-Aquitaine et Occitanie, et intervient en entreprise comme en milieu de soins.',
  heroImage: '/assets/img/une-ombre-spotlight.webp',
  heroYoutubeId: '3hCh3oIrPfQ',
  brandSubtitle: 'Coup de Théâtre · Clown · Formations',
  phone: '07 56 81 83 04',
  email: 'colpodiscena.pro@gmail.com',
  address: 'Association Compagnie Colpo Di Scena — 37 Chemin de Lestanquet, 64100 Bayonne',
  regions: 'Pays Basque (64) · Landes (40) · Bordeaux (33) · Toulouse / Occitanie (31)',
  instagram: 'https://www.instagram.com/colpo.discena/',
  facebook: 'https://www.facebook.com/profile.php?id=61565151415742',
  entrepriseTitle: 'Cohésion d’équipe & prise de parole par le jeu',
  entrepriseLead:
    'Nous concevons une ingénierie pédagogique sur-mesure (modules de 6h à 12h en inter ou intra, 6 à 12 participants, sans prérequis) pour libérer la parole et prévenir les risques psychosociaux.',
  entrepriseImage: '/assets/img/entreprise-duo.webp',
  entreprisePoints: [
    'Atelier Improvisation-Clown (12h) : posture, présence, écoute active et accompagnement au changement.',
    'Atelier Jeux de Rôle (6h) : changer son regard sur l’autre, gérer les conflits avec recul et créativité face à l’imprévu.',
    'Spectacle sur-mesure : restitution humoristique et sensible de vos enjeux d’entreprise.',
  ],
  soinsTitle: 'Des visites artistiques, pas de simples animations',
  soinsLead:
    'En lien étroit avec les équipes médico-soignantes (briefing avant visite, débriefing après), nos duos de clowns certifiés créent une relation d’improvisation authentique où chaque patient devient acteur de l’instant.',
  soinsImage: '/assets/img/soins-duo.webp',
  soinsPoints: [
    'Offrir des moments de relation privilégiée et alléger les souffrances par le jeu et l’imaginaire.',
    'Créer des repères joyeux partagés entre patients, résidents, familles et soignants.',
    'Protocole d’intervention sur-mesure établi avec la direction et l’équipe de soins.',
  ],
  scolaireTitle: 'Éloquence, confiance en soi & préparation aux oraux',
  scolaireLead:
    'Nous intervenons auprès des associations, collèges, lycées, universités et structures jeunesse pour accompagner élèves, étudiants et adhérents dans leur aisance à l’oral grâce aux outils du théâtre et du clown.',
  scolaireImage: '/assets/img/art-oratoire-spotlight.jpg',
  scolairePoints: [
    'Préparation aux oraux d’examen : gestion du trac, posture, respiration, structuration du propos et présence face au jury (Grand Oral, brevet, concours, soutenances).',
    'Entretiens d’embauche : valoriser son parcours avec authenticité, gagner en repartie et gérer les questions imprévues.',
    'Aide à la prise de parole en public : poser sa voix, occuper l’espace, capter l’attention et rendre son discours vivant.',
    'Travail sur la confiance en soi : apprivoiser le regard des autres, transformer le doute en énergie positive et oser s’exprimer sans crainte du jugement.',
  ],
};

export interface ShowItem {
  id: string;
  title: string;
  status: string;
  format: string;
  audience: string;
  pitch: string;
  note?: string;
  credits: { role: string; name: string }[];
  heroImage: string;
  gallery: string[];
  pressPdf: string;
  teaserYoutubeId?: string;
  interviewYoutubeId?: string;
  history: { date: string; place: string; detail: string }[];
}

export const BRAND = {
  name: 'Compagnie Colpo Di Scena',
  subtitle: 'Coup de Théâtre · Clown · Formations',
  phone: '07 56 81 83 04',
  phoneHref: 'tel:+33756818304',
  email: 'colpodiscena.pro@gmail.com',
  address: 'Association Compagnie Colpo Di Scena — 37 Chemin de Lestanquet, 64100 Bayonne',
  regions: 'Pays Basque (64) · Landes (40) · Bordeaux (33) · Toulouse / Occitanie (31)',
  instagram: 'https://www.instagram.com/colpo.discena/',
  facebook: 'https://www.facebook.com/profile.php?id=61565151415742',
};

export const SHOWS: ShowItem[] = [
  {
    id: 'une-ombre-qui-marche',
    title: 'Une Ombre Qui Marche',
    status: 'En tournée',
    format: 'Solo de Clown · D’après William Shakespeare',
    audience: 'Tout public',
    pitch:
      'Flack, régisseur et homme à tout faire sur le plateau, doit faire patienter le public avant la célèbre pièce « Macbeth » de William Shakespeare. Il rêve de briller sous les feux de la rampe… Et si, ce soir, son rêve devenait réalité ?',
    credits: [
      { role: 'Jeu', name: 'Sylvain Legardeur' },
      { role: 'Mise en scène', name: 'Maria Aguirre' },
      { role: 'Direction d’acteur', name: 'Stéphanie Djaudi-Guiraudon' },
    ],
    heroImage: '/assets/img/une-ombre-spotlight.webp',
    gallery: [
      '/assets/img/une-ombre-spotlight.webp',
      '/assets/img/une-ombre-stage.webp',
      '/assets/img/une-ombre-4.webp',
      '/assets/img/une-ombre-bw.jpg',
      '/assets/img/une-ombre-3.webp',
      '/assets/img/une-ombre-5.webp',
    ],
    pressPdf: '/assets/docs/dossier-presse-une-ombre-qui-marche.pdf',
    teaserYoutubeId: '3hCh3oIrPfQ',
    interviewYoutubeId: 'kaHXZL9B19k',
    history: [
      { date: 'Janvier 2026', place: 'L’Entracte, Hossegor', detail: '1 représentation' },
      { date: 'Décembre 2025', place: 'Théâtre Le Fil à Plomb, Toulouse', detail: '3 représentations' },
      { date: 'Novembre 2025', place: 'Lit-et-Mixe', detail: '1 représentation' },
      { date: 'Septembre 2025', place: 'Théâtre du Fard, Saint-Jory', detail: '2 représentations' },
      { date: 'Été 2024', place: 'Théâtre du Fard, Saint-Jory', detail: 'Résidence d’écriture chorégraphique et corporelle' },
      { date: 'Janvier 2024', place: 'Théâtre de Poche, Toulouse', detail: '2 représentations' },
    ],
  },
  {
    id: 'richard-3',
    title: 'Richard 3',
    status: 'En création',
    format: 'Duo Clownesque · D’après William Shakespeare',
    audience: 'Tout public',
    pitch:
      'Monsieur Flack, metteur en scène autoproclamé, arrive pour présenter « son » Richard III. Il cabotine, séduit, ordonne. À ses côtés, Jimmy Boy, comédien sincère et amoureux du texte, impatient de briller — et prêt à tout pour réussir.',
    note:
      'La rencontre de l’œuvre shakespearienne et de l’univers du clown : une exploration grinçante et tendre du Pouvoir, de l’autorité, de l’emprise et de ce qui corrompt autant celui qui commande que celui qui obéit.',
    credits: [
      { role: 'Jeu', name: 'Sylvain Legardeur & Romain Faccini' },
      { role: 'Direction d’acteur', name: 'Aurore Dinercé' },
      { role: 'Mise en scène', name: 'Compagnie Colpo Di Scena' },
    ],
    heroImage: '/assets/img/richard3-duo.jpg',
    gallery: [
      '/assets/img/richard3-duo.jpg',
      '/assets/img/richard3-fight.jpg',
      '/assets/img/richard3-flack.jpg',
      '/assets/img/richard3-jimmy.jpg',
    ],
    pressPdf: '/assets/docs/dossier-artistique-richard-iii.pdf',
    history: [
      { date: '2026 / 2027', place: 'Recherche lieux de résidence & partenaires', detail: 'Production en cours' },
      { date: 'Mars / Avril 2026', place: 'Théâtre du Fard, Saint-Jory', detail: 'Résidence plateau & écriture' },
      { date: 'Février 2026', place: 'La Cascade', detail: 'Exploration et formation, matière de jeu' },
      { date: 'Décembre 2025', place: 'Itinérance', detail: 'Résidence de recherche et d’écriture' },
    ],
  },
];

export const TEAM = [
  {
    name: 'Sylvain Legardeur',
    role: 'Comédien, Clown & Pédagogue',
    image: '/assets/img/team-sylvain.avif',
    bio: 'Anime depuis plus de 20 ans des ateliers théâtre, improvisation, théâtre-clown et expression corporelle. Psychologue de l’Éducation nationale depuis 2001, il place le mouvement et le jeu au cœur de l’autonomie créative.',
    quote: '« C’est en jouant et seulement en jouant que l’enfant ou l’adulte est capable d’être créatif. » — Winnicott',
    training: 'Cie Nez à Nez, Mario Gonzalez, Thomas Leabhart (Mime corporel), Claire Heggen & Yves Marc (Théâtre du Mouvement), Jean-Claude Cotillard (Burlesque).',
  },
  {
    name: 'Felicia Moreno',
    role: 'Comédienne & Clown en milieu de soins',
    image: '/assets/img/team-felicia.jpg',
    bio: 'Clown en milieu de soins certifiée par le Bataclown, elle intervient en EHPAD, hôpitaux et maisons seniors. Certifiée « P’tibou Relax » (EIBE) et animatrice socio-culturelle, elle accompagne enfants et adultes dans l’expression des émotions.',
    quote: '« Le clown est un art qui rapproche les humains, allège les souffrances et ouvre des parenthèses de joie. »',
    training: 'Certification Bataclown (clown en milieu de soins), Certification P’tibou Relax (EIBE Launaguet).',
  },
  {
    name: 'Romain Faccini',
    role: 'Artiste associé · Comédien & Auteur',
    image: '/assets/img/team-romain.jpg',
    bio: 'Formé au clown et au théâtre contemporain à Toulouse puis en formation approfondie 3 ans au Théâtre des Chimères à Biarritz. Co-interprète de « Richard 3 » et animateur au Théâtre du Fard.',
    quote: '« Une direction d’acteur fondée sur l’engagement corporel, la musicalité du mouvement et la sincérité du jeu. »',
    training: 'Théâtre des Chimères (Biarritz), Académie des Arts du Mime et du Geste (Périgueux), Yves Marc, Bruno Krief.',
  },
];

export const INITIAL_TOUR_DATES = [
  {
    showSlug: 'une-ombre-qui-marche',
    showTitle: 'Une Ombre Qui Marche',
    eventDateLabel: 'Sam. 16 Janvier 2027 · 20h30',
    eventDateIso: '2027-01-16',
    city: 'Bordeaux',
    venue: 'Théâtre Le Petit Plateau',
    details: 'Spectacle Clown — Solo d’après Macbeth de William Shakespeare. Tout public.',
    bookingUrl: 'https://www.helloasso.com/associations/foenix/evenements/une-ombre-qui-marche-1',
    isUpcoming: true,
  },
  {
    showSlug: 'une-ombre-qui-marche',
    showTitle: 'Une Ombre Qui Marche',
    eventDateLabel: 'Dim. 31 Janvier 2027 · 19h30',
    eventDateIso: '2027-01-31',
    city: 'Bordeaux',
    venue: 'Théâtre Le Petit Plateau',
    details: 'Spectacle Clown — Solo d’après Macbeth de William Shakespeare. Tout public.',
    bookingUrl: 'https://www.helloasso.com/associations/foenix/evenements/une-ombre-qui-marche-31-janv',
    isUpcoming: true,
  },
];

export const INITIAL_WORKSHOPS = [
  {
    slug: 'launaguet-masque',
    city: 'Launaguet',
    dept: '31',
    region: 'Haute-Garonne',
    title: 'Stage · Théâtre Jeu Masqué',
    level: 'Stage week-end · Adultes, tous niveaux',
    venue: 'Salle Molière, Launaguet (31)',
    schedule: 'Sam. & Dim. 10h–17h',
    price: '100 € le week-end',
    dates: ['23–24 Janvier 2027 · 10h–17h'],
    registrationLinks: [],
    image: '/assets/img/stage-jeu-masque.jpg',
    summary:
      'Un week-end d’immersion dans le jeu masqué théâtral : découvrir la puissance expressive du masque de bois, engager tout le corps et laisser naître des personnages singuliers et vivants.',
    status: 'Stage Janvier 2027',
    maxSpots: 12,
    sortOrder: 0,
  },
  {
    slug: 'bouloc-clown-impro',
    city: 'Bouloc',
    dept: '31',
    region: 'Haute-Garonne',
    title: 'Stage · Clown & Improvisation (3 jours)',
    level: 'Adultes · Tous niveaux, sans prérequis',
    venue: 'Théâtre du Fard — Maison des Associations, Bouloc (31)',
    schedule: '10h–13h & 14h30–17h30 · Limité à 10 personnes',
    price: '210 € les 3 jours',
    dates: ['27, 28 & 29 Mars 2027 · 3 jours'],
    registrationLinks: [
      {
        label: 'S’inscrire (Théâtre du Fard) ↗',
        url: 'https://theatredufard.fr/evenement/clown-et-improvisation',
      },
    ],
    image: '/assets/img/stage-clown-impro.jpg',
    summary:
      'Le clown comme philosophie, l’improvisation pour structure : 3 jours pour enrichir l’imaginaire, explorer la conscience et la dissociation corporelles, et jouer sans filet entre rire et profondeur.',
    status: 'Stage Mars 2027',
    maxSpots: 10,
    sortOrder: 1,
  },
  {
    slug: 'begles',
    city: 'Bègles',
    dept: '33',
    region: 'Gironde',
    title: '5 Week-ends · Approfondissement & Duo',
    level: 'Initiés & approfondissement',
    venue: 'Complexe Langevin, Bègles (33)',
    schedule: 'Sam. 14h–18h · Dim. 10h–13h & 14h–17h',
    price: '90 € / week-end',
    dates: [
      '26–27 Septembre 2026',
      '21–22 Novembre 2026',
      '16–17 Janvier 2027',
      '20–21 Mars 2027',
      '22–23 Mai 2027 (à confirmer)',
    ],
    summary:
      'Affiner la construction de votre personnage clownesque, expérimenter le solo et explorer les dynamiques de duo : autorité, pouvoir, écoute et rupture.',
    image: '/assets/img/atelier-begles-spotlight.jpg',
    status: 'Ouvert 2026–2027',
    maxSpots: 12,
    sortOrder: 1,
  },
  {
    slug: 'capbreton',
    city: 'Capbreton / Hossegor',
    dept: '40',
    region: 'Landes',
    title: '2 Week-ends Thématiques (12h / week-end)',
    level: 'Adultes & ados · Débutants ou initiés',
    venue: 'Studio 40 · En collaboration avec « Les Ateliers d’Armando »',
    schedule: 'Sam. & Dim. 10h–13h & 14h–17h · 8 à 12 participants',
    price: '100 € / week-end',
    dates: [
      '12–13 Décembre 2026 — Thème « Clown et burlesque »',
      '6–7 Mars 2027 — Thème « Clown et fantaisie »',
    ],
    summary:
      'Un voyage ludique, sincère et profond au cœur du jeu clownesque : le nez rouge comme masque qui révèle, l’art du flop, le corps et l’improvisation.',
    image: '/assets/img/atelier-capbreton-spotlight.jpg',
    status: 'Ouvert 2026–2027',
    maxSpots: 12,
    sortOrder: 2,
  },
  {
    slug: 'castelginest',
    city: 'Castelginest',
    dept: '31',
    region: 'Haute-Garonne',
    title: '8 Dimanches · Révéler son clown intérieur',
    level: 'Adultes · Tous niveaux, sans prérequis',
    venue: 'Salle Testou, 15 Rue du Docteur Mateo, Castelginest (31)',
    schedule: 'Dimanche 10h–13h & 14h–17h (6h) · Limité à 10 personnes',
    price: '50 € / journée',
    dates: [
      '18 Octobre 2026',
      '29 Novembre 2026',
      '20 Décembre 2026',
      '31 Janvier 2027',
      '7 Février 2027',
      '4 Avril 2027',
      '9 Mai 2027',
      '6 Juin 2027',
    ],
    summary:
      'À la croisée du jeu scénique et de l’exploration de soi : spontanéité, accueil des émotions, lâcher-prise et présence dans un cadre bienveillant.',
    image: '/assets/img/atelier-castelginest-spotlight.jpg',
    status: 'Ouvert 2026–2027',
    maxSpots: 10,
    sortOrder: 3,
  },
  {
    slug: 'saint-jory',
    city: 'Saint-Jory',
    dept: '31',
    region: 'Haute-Garonne',
    title: 'Hebdomadaire (Lundi soir) & 8 Week-ends',
    level: 'Clown Adultes · Partenariat Théâtre du Fard',
    venue: 'Salle Convivencia, Saint-Jory (31)',
    schedule: 'Lundi soir 19h30–22h30 ou 1 week-end / mois (Sam. 10h–17h30)',
    price: '480 € / 600 € · Théâtre du Fard',
    dates: [
      'Lundi soir 19h30–22h30 (Hebdomadaire · 1ère séance découverte gratuite)',
      '1 Week-end par mois, sept. à mai (1er week-end découverte)',
    ],
    registrationLinks: [
      {
        label: 'Inscription Hebdomadaire ↗',
        url: 'https://theatredufard.fr/evenement/atelier-clown-adultes',
      },
      {
        label: 'Inscription Week-ends ↗',
        url: 'https://theatredufard.fr/evenement/week-end-clown',
      },
    ],
    summary:
      'Chausser le « plus petit masque du monde » en troupe : désapprentissage, fondamentaux, improvisations et création d’un spectacle de clown-théâtre en fin de saison.',
    image: '/assets/img/atelier-saint-jory-spotlight.jpg',
    status: 'Partenaire',
    maxSpots: 8,
    sortOrder: 4,
  },
  {
    slug: 'bayonne',
    city: 'Bayonne',
    dept: '64',
    region: 'Pays Basque',
    title: 'Ateliers Clown · Maison du Sequé',
    level: 'Pause saison 2026–2027',
    venue: 'Maison du Sequé, Bayonne (64)',
    schedule: 'Reprise ultérieure — inscrivez-vous à la liste d’alerte',
    price: '40 € / séance (hors saison)',
    dates: ['Pas de cours réguliers en 2026–2027'],
    summary:
      'Les vendredis soir à la Maison du Sequé font une pause pour la saison 2026–2027. Contactez-nous pour être informé de la reprise ou des stages ponctuels au Pays Basque.',
    image: '/assets/img/atelier-bayonne-spotlight.jpg',
    status: 'En pause 2026–2027',
    maxSpots: 10,
    sortOrder: 5,
  },
];

export const INITIAL_REVIEWS = [
  {
    authorName: 'Sophie',
    showTitle: 'Une Ombre Qui Marche',
    rating: 5,
    quote:
      'Pour les amoureux du clown de scène, de la poésie et du farfelu. Spectacle absolument génial. J’ai pleuré de rire. Plein de tendresse et d’absurde. Cela devrait être remboursé par la sécurité sociale !',
    status: 'approved',
  },
  {
    authorName: 'Aimeline',
    showTitle: 'Une Ombre Qui Marche',
    rating: 5,
    quote:
      'La salle entière est partie à l’époque shakespearienne, loin des tracas du monde, le sourire jusqu’aux oreilles. C’est émouvant de voir comme l’art rassemble les humains.',
    status: 'approved',
  },
  {
    authorName: 'Hélène',
    showTitle: 'Une Ombre Qui Marche',
    rating: 5,
    quote:
      'Une barre de rire tout du long ! Une vivacité qui nous embarque pendant plus d’une heure et une fois fini il nous tarde le prochain spectacle.',
    status: 'approved',
  },
  {
    authorName: 'Aimée',
    showTitle: 'Une Ombre Qui Marche',
    rating: 5,
    quote:
      'Décalé et loufoque à souhait ! J’ai passé un très bon moment, j’ai ri comme une baleine du début à la fin ! Bravo et merci !',
    status: 'approved',
  },
  {
    authorName: 'Valérie',
    showTitle: 'Une Ombre Qui Marche',
    rating: 5,
    quote:
      'Ça faisait très longtemps que je n’avais pas ri autant et aussi simplement. Merci d’être aussi généreux dans le partage des émotions.',
    status: 'approved',
  },
  {
    authorName: 'June',
    showTitle: 'Une Ombre Qui Marche',
    rating: 5,
    quote:
      'Très drôle ! Un spectacle avec des improvisations qui tombent juste et qui font rire et sourire ! Je recommande vivement.',
    status: 'approved',
  },
];

export const INITIAL_INTRANET_RESOURCES = [
  {
    title: 'Dossier de Presse — Une Ombre Qui Marche',
    category: 'Diffusion',
    content: 'Version officielle PDF prête à envoyer aux programmateurs et lieux partenaires.',
    url: '/assets/docs/dossier-presse-une-ombre-qui-marche.pdf',
  },
  {
    title: 'Dossier Artistique — Richard 3',
    category: 'Création',
    content: 'Dossier artistique 2026–2027 pour les demandes de résidences et coproductions.',
    url: '/assets/docs/dossier-artistique-richard-iii.pdf',
  },
  {
    title: 'Administration du site (Avis, Inscriptions, Dates)',
    category: 'Gestion',
    content: 'Accès direct au back-office pour modérer les avis spectateurs et suivre les inscriptions.',
    url: '/admin',
  },
];
