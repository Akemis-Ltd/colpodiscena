export interface WorkshopDetailSection {
  title: string;
  subtitle?: string;
  intro?: string;
  items: {
    heading?: string;
    text: string;
    subitems?: string[];
  }[];
  layout?: 'cards' | 'checklist' | 'tags';
}

export interface WorkshopMarketingDetail {
  slug: string;
  tagline: string;
  heroSubtitle: string;
  durationBadge: string;
  introHeading: string;
  introParagraphs: string[];
  invitationsTitle?: string;
  invitations?: string[];
  sections: WorkshopDetailSection[];
  audienceTitle: string;
  audiencePoints: string[];
  whatToBring?: string[];
  practicalNotes?: {
    label: string;
    text: string;
    linkUrl?: string;
    linkLabel?: string;
  }[];
  ctaLabel?: string;
}

export const WORKSHOP_DETAILS: Record<string, WorkshopMarketingDetail> = {
  begles: {
    slug: 'begles',
    tagline: 'Approfondissement · Solo & Duo',
    heroSubtitle:
      '5 week-ends pour affiner votre personnage clownesque, oser le solo et explorer la relation à l’autre sur scène.',
    durationBadge: '5 week-ends · 10h par week-end',
    introHeading: 'Aller plus loin dans la singularité de votre clown',
    introParagraphs: [
      'Dans cet atelier, nous affinons la construction de votre personnage clownesque, dans sa singularité, sa folie douce et son humanité.',
      'Ce cycle s’adresse à celles et ceux qui ont déjà approché l’univers du clown et souhaitent aller plus loin dans l’exploration de leur jeu, de leur présence et de leur relation à la scène et au public.',
    ],
    sections: [
      {
        title: 'Chaque week-end, une étape pour nourrir votre clown',
        subtitle: '3 axes de travail complémentaires',
        layout: 'cards',
        items: [
          {
            heading: 'Construction du personnage',
            text: 'À travers improvisations, jeux corporels et travail sur l’imaginaire, vous approfondissez la couleur, les moteurs, les obsessions et le rythme propres à votre clown.',
          },
          {
            heading: 'Travail du solo',
            text: 'Vous choisissez (ou découvrez) un solo à travailler : un véritable terrain d’expérimentation, de mise à nu, de plaisir de jeu et de précision scénique.',
          },
          {
            heading: 'Relations en jeu & Duo',
            text: 'Une attention particulière est portée à la relation à l’autre — sur scène comme en dehors. Nous explorons notamment :',
            subitems: [
              'La frontière subtile entre autorité et pouvoir',
              'Les dynamiques de domination et de soumission dans le jeu',
              'La cohabitation entre deux clowns dans le travail du duo, entre complémentarité et conflit, écoute et rupture',
            ],
          },
        ],
      },
    ],
    audienceTitle: 'À qui s’adresse ce cycle ?',
    audiencePoints: [
      'Aux personnes ayant déjà approché l’univers du clown (initiation ou pratique régulière).',
      'À celles et ceux qui souhaitent approfondir leur personnage, explorer le solo et affiner leur jeu en duo face au public.',
    ],
    whatToBring: [
      'Une tenue souple et confortable pour le mouvement',
      'Votre nez rouge (si vous en avez déjà un) et quelques éléments de costume si votre clown en possède',
      'L’envie d’expérimenter, de vous surprendre et de jouer avec l’autre',
    ],
    ctaLabel: 'Me pré-inscrire au cycle de Bègles',
  },

  capbreton: {
    slug: 'capbreton',
    tagline: 'En collaboration avec « Les Ateliers d’Armando »',
    heroSubtitle:
      '2 week-ends thématiques de 12 heures pour un voyage ludique, sincère et profond au cœur du jeu clownesque.',
    durationBadge: '2 week-ends · 12h par week-end',
    introHeading: 'À la découverte du jeu clownesque',
    introParagraphs: [
      'Un voyage ludique, sincère et profond au cœur du jeu clownesque. Que vous soyez débutant·e, curieux·se ou déjà initié·e au monde du clown, cet atelier vous propose un cadre bienveillant pour explorer, rencontrer et approfondir votre propre univers clownesque.',
      'Chaque week-end est construit autour d’un thème spécifique (« Clown et burlesque » puis « Clown et fantaisie ») afin de varier les explorations et de nourrir votre imaginaire.',
    ],
    sections: [
      {
        title: 'Objectifs de l’atelier',
        layout: 'checklist',
        items: [
          { text: 'Découvrir son clown : celui qui nous habite, unique et authentique.' },
          {
            text: 'Expérimenter le plaisir du jeu, de l’instant présent et de la vulnérabilité joyeuse.',
          },
          {
            text: 'Approfondir les fondamentaux du clown : écoute, regard, rythme, émotions, échec, complicité avec le public.',
          },
          {
            text: 'Explorer le corps, la voix, le ridicule, la poésie et la puissance du clown.',
          },
        ],
      },
      {
        title: 'Déroulé d’un week-end',
        subtitle: 'Samedi et dimanche · 10h–13h et 14h–17h',
        layout: 'cards',
        items: [
          {
            heading: 'Échauffement corporel & vocal',
            text: 'Un temps dédié à la mise en mouvement, à l’ancrage, à la disponibilité du corps et de la voix.',
          },
          {
            heading: 'Improvisation & jeu',
            text: 'Des exercices ludiques et progressifs pour libérer la spontanéité et entrer dans l’état de clown.',
          },
          {
            heading: 'Retours bienveillants',
            text: 'Des temps d’échange constructifs pour nourrir le processus créatif de chacun·e en toute sécurité.',
          },
        ],
      },
      {
        title: 'Contenus abordés',
        subtitle: 'Les grands piliers explorés sur le plateau',
        layout: 'tags',
        items: [
          { text: 'Le jeu clownesque : plaisir, écoute et authenticité' },
          { text: 'Le nez rouge : un masque qui révèle' },
          { text: 'Le rapport au public et à l’instant' },
          { text: 'Les émotions comme moteur de jeu' },
          { text: 'Le corps comme source d’inspiration' },
          { text: 'L’art du flop : rater avec grâce' },
          { text: 'L’improvisation clownesque : solo, duo, trio…' },
          { text: 'Créer une petite forme (selon le niveau du groupe)' },
        ],
      },
    ],
    audienceTitle: 'Pour qui ?',
    audiencePoints: [
      'Adultes et adolescents, débutants ou déjà initiés.',
      'Petit groupe convivial de 8 à 12 personnes pour un accompagnement attentif.',
    ],
    whatToBring: [
      'Une tenue confortable pour bouger librement',
      'Un nez de clown (si vous en avez un)',
      'Votre bonne humeur… et vos maladresses !',
    ],
    practicalNotes: [
      {
        label: 'Partenariat',
        text: 'Organisé en collaboration avec l’association « Les Ateliers d’Armando » au Studio 40.',
      },
    ],
    ctaLabel: 'Me pré-inscrire à Capbreton / Hossegor',
  },

  castelginest: {
    slug: 'castelginest',
    tagline: 'Atelier Clown Adultes · 8 dimanches',
    heroSubtitle:
      '8 dimanches tout au long de l’année pour révéler votre clown intérieur — entre jeu scénique et exploration de soi.',
    durationBadge: '8 dimanches · 6h par journée',
    introHeading: 'Un voyage entre jeu et création',
    introParagraphs: [
      'Le clown, loin des clichés du cirque, est un personnage authentique, sensible, drôle et profondément humain. À travers le travail du clown de théâtre, cet atelier propose une exploration de soi, à la croisée des chemins entre développement personnel et jeu scénique.',
    ],
    invitationsTitle: 'Sur 8 dimanches répartis dans l’année, cet espace bienveillant et ludique vous invite à :',
    invitations: [
      'Vous reconnecter à votre spontanéité',
      'Explorer vos émotions avec humour et tendresse',
      'Libérer votre créativité à travers le masque de clown',
      'Traverser vos fragilités pour en faire une force expressive',
    ],
    sections: [
      {
        title: 'Objectifs de l’atelier',
        layout: 'checklist',
        items: [
          { text: 'Découvrir et faire naître son clown unique et sincère' },
          { text: 'Apprivoiser le regard de l’autre et développer la présence scénique' },
          {
            text: 'Utiliser le jeu clownesque comme outil d’ancrage, de lâcher-prise et de transformation',
          },
          { text: 'Travailler sur le non-jugement, l’écoute de soi et l’accueil de l’instant' },
          { text: 'Créer un espace d’expression libre, ludique et profondément humain' },
        ],
      },
    ],
    audienceTitle: 'À qui s’adresse cet atelier ?',
    audiencePoints: [
      'À toute personne curieuse d’explorer son univers intérieur de façon ludique.',
      'Aucune expérience théâtrale préalable n’est requise. Ce qui compte, c’est l’envie de jouer, d’oser et de se découvrir autrement.',
    ],
    whatToBring: [
      'Une tenue confortable adaptée au mouvement',
      'De quoi partager ou prendre votre pause déjeuner (pause entre 13h et 14h)',
      'Votre curiosité et l’envie de jouer sans jugement',
    ],
    practicalNotes: [
      {
        label: 'Format',
        text: '8 dimanches sur l’année (6h par journée : 10h–13h et 14h–17h), en petit groupe limité à 10 participants à la Salle Testou.',
      },
    ],
    ctaLabel: 'Me pré-inscrire à Castelginest',
  },

  bayonne: {
    slug: 'bayonne',
    tagline: 'Atelier Clown Adultes · Maison du Sequé',
    heroSubtitle:
      'Le vendredi soir pour révéler votre clown intérieur — un espace bienveillant entre développement personnel et jeu scénique.',
    durationBadge: 'Vendredi soir · 4h (18h–22h) · Sans engagement à l’année',
    introHeading: 'Un voyage entre jeu et création',
    introParagraphs: [
      'Le clown, loin des clichés du cirque, est un personnage authentique, sensible, drôle et profondément humain. À travers le travail du clown de théâtre, cet atelier propose une exploration de soi, à la croisée des chemins entre développement personnel et jeu scénique.',
      'Note saison 2026–2027 : les ateliers réguliers du vendredi soir à la Maison du Sequé font une pause cette saison. Vous pouvez néanmoins découvrir tout le programme de l’atelier et vous inscrire sur la liste d’alerte pour être prévenu·e de la reprise ou des stages ponctuels au Pays Basque.',
    ],
    invitationsTitle: 'Réparti sur plusieurs vendredis dans l’année, cet espace bienveillant et ludique vous invite à :',
    invitations: [
      'Vous reconnecter à votre spontanéité',
      'Explorer vos émotions avec humour et tendresse',
      'Libérer votre créativité à travers le masque de clown',
      'Traverser vos fragilités pour en faire une force expressive',
    ],
    sections: [
      {
        title: 'Objectifs de l’atelier',
        layout: 'checklist',
        items: [
          { text: 'Découvrir et faire naître son clown unique et sincère' },
          { text: 'Apprivoiser le regard de l’autre et développer la présence scénique' },
          {
            text: 'Utiliser le jeu clownesque comme outil d’ancrage, de lâcher-prise et de transformation',
          },
          { text: 'Travailler sur le non-jugement, l’écoute de soi et l’accueil de l’instant' },
          { text: 'Créer un espace d’expression libre, ludique et profondément humain' },
        ],
      },
    ],
    audienceTitle: 'À qui s’adresse cet atelier ?',
    audiencePoints: [
      'À toute personne curieuse d’explorer son univers intérieur de façon ludique.',
      'Aucune expérience théâtrale préalable n’est requise. Ce qui compte, c’est l’envie de jouer, d’oser et de se découvrir autrement.',
    ],
    practicalNotes: [
      {
        label: 'Souplesse',
        text: 'Format habituel de 4h le vendredi soir (18h–22h), sans engagement sur l’année, limité à 10 participants.',
      },
      {
        label: 'Adhésion association (en période d’ouverture)',
        text: 'Une adhésion annuelle de 10 € à l’association « La ferme des Loustaounaou » est demandée lors des sessions régulières.',
        linkUrl: 'https://www.helloasso.com/associations/association-la-ferme-de-loustaounaou',
        linkLabel: 'Voir La ferme des Loustaounaou sur HelloAsso ↗',
      },
    ],
    ctaLabel: 'M’inscrire sur la liste d’alerte Bayonne',
  },
};

export function getWorkshopDetail(slug: string): WorkshopMarketingDetail | undefined {
  return WORKSHOP_DETAILS[slug];
}

export function hasWorkshopDetail(slug: string): boolean {
  return slug in WORKSHOP_DETAILS;
}
