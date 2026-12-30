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

  'launaguet-masque': {
    slug: 'launaguet-masque',
    tagline: 'Stage Week-end · Théâtre & Masque de bois',
    heroSubtitle:
      'Un week-end d’immersion dans le jeu masqué théâtral : engager tout le corps et laisser naître des personnages singuliers et vivants.',
    durationBadge: 'Week-end · 12h (Sam. & Dim. 10h–17h)',
    introHeading: 'La puissance expressive du masque de bois',
    introParagraphs: [
      'Lorsque le visage s’efface derrière le masque, c’est tout le corps qui se met à parler. Le jeu masqué théâtral est une école formidable de présence, de précision physique et de disponibilité à l’instant.',
      'Le temps d’un week-end à la Salle Molière de Launaguet, nous explorerons la rencontre avec le masque de bois : comment écouter sa forme, adopter sa démarche, son rythme et son souffle pour donner vie à des personnages inattendus, drôles ou bouleversants.',
    ],
    invitationsTitle: 'Pendant ces deux journées d’exploration physique et ludique, vous serez invité·e à :',
    invitations: [
      'Placer le corps et le mouvement au centre de l’expression scénique',
      'Passer par la neutralité pour laisser surgir un personnage authentique',
      'Jouer sans le filtre des mots grâce au regard, aux appuis et au rythme',
      'Goûter à la liberté jubilatoire de la métamorphose sur scène',
    ],
    sections: [
      {
        title: 'Les axes du stage',
        subtitle: 'De la préparation corporelle à l’improvisation masquée',
        layout: 'cards',
        items: [
          {
            heading: 'Éveil corporel & neutralité',
            text: 'Préparer le corps, affiner les appuis, l’équilibre et l’écoute de l’espace pour rendre chaque geste lisible et habité.',
          },
          {
            heading: 'La rencontre avec le masque',
            text: 'Apprendre à « chausser » le masque, découvrir son caractère, sa posture, son centre de gravité et son énergie propre.',
          },
          {
            heading: 'Improvisations solo & duo',
            text: 'Mettre les personnages masqués en situation : rencontres, ruptures, écoute du partenaire et connivence avec le public.',
          },
        ],
      },
      {
        title: 'Objectifs pédagogiques',
        layout: 'checklist',
        items: [
          { text: 'Développer sa présence scénique et sa « densité corporelle ».' },
          { text: 'Explorer l’amplification, la précision du geste et la musicalité du mouvement.' },
          { text: 'Lâcher le contrôle mental pour laisser l’impulsion physique guider le jeu.' },
          { text: 'Nourrir son imaginaire et sa palette de personnages.' },
        ],
      },
    ],
    audienceTitle: 'À qui s’adresse ce stage ?',
    audiencePoints: [
      'Aux adultes de tous niveaux, débutants curieux comme comédien·nes ou clowns souhaitant enrichir leur jeu corporel.',
      'Aucun prérequis théâtral n’est nécessaire : les masques sont fournis sur place.',
    ],
    whatToBring: [
      'Une tenue souple et neutre (idéalement sombre) pour mettre le masque en valeur',
      'Des chaussures souples ou chaussettes antidérapantes',
      'Votre pique-nique pour la pause déjeuner',
    ],
    ctaLabel: 'Me pré-inscrire au stage de Launaguet',
  },

  'bouloc-clown-impro': {
    slug: 'bouloc-clown-impro',
    tagline: 'En partenariat avec le Théâtre du Fard · 3 jours',
    heroSubtitle:
      'Le clown comme philosophie, l’improvisation pour structure : trois jours pour conjuguer improvisation théâtrale et théâtre-clown sans filet.',
    durationBadge: '3 jours · 10h–13h & 14h30–17h30',
    introHeading: 'Apprendre à tomber, à se relever, à faire de sa fragilité une force',
    introParagraphs: [
      'Trois jours pour conjuguer improvisation théâtrale et théâtre-clown. Une formation qui s’adresse aux comédien·nes comme à toute personne qui souhaite découvrir la liberté et la joie du jeu improvisé sur scène.',
      'Le clown ne triche pas. Il rate, il insiste, il s’étonne, et c’est précisément là qu’il nous touche. L’improvisation lui offre un terrain de jeu sans filet, où l’imaginaire peut se déployer sans retenue.',
      'Entre rire et profondeur, une formation qui transforme la façon d’être en scène — et parfois un peu plus. Et n’oublions pas : « L’improvisation, ça ne s’improvise pas. » — Louis Jouvet.',
    ],
    sections: [
      {
        title: 'Ce que nous travaillerons',
        subtitle: '5 piliers entre clown et improvisation',
        layout: 'checklist',
        items: [
          {
            text: 'Enrichir l’imaginaire : créer des personnages et des situations pour le jeu clownesque, oser nourrir des mondes fabuleux, fantastiques, irréels et fantaisistes.',
          },
          {
            text: 'Donner forme à la fiction : produire des images, construire des récits, alimenter la dramaturgie de l’improvisation.',
          },
          {
            text: 'La conscience du corps : repérer ce qui bouge en nous et les images que notre posture crée sur scène.',
          },
          {
            text: 'La dissociation corporelle : faire une chose à la fois, savoir n’articuler qu’une seule partie de son corps.',
          },
          {
            text: 'Mettre ses émotions au service du jeu, avec sincérité et engagement.',
          },
        ],
      },
    ],
    audienceTitle: 'À qui s’adresse ce stage ?',
    audiencePoints: [
      'Adultes à partir de 17 ans — tous niveaux, aucune expérience requise.',
      'Comédien·nes, improvisateur·rices ou curieux·ses souhaitant explorer la liberté du jeu clownesque.',
      'Petit groupe limité à 10 personnes pour un travail précis et bienveillant.',
    ],
    whatToBring: [
      'Une tenue confortable adaptée au mouvement',
      'Votre nez rouge (si vous en avez un)',
      'Votre curiosité et l’envie de jouer sans filet',
    ],
    practicalNotes: [
      {
        label: 'Tarif réduit',
        text: 'Participation réduite possible pour les demandeur·euses d’emploi, étudiant·es, multi-ateliers ou situations particulières (à voir directement avec le Théâtre du Fard).',
      },
      {
        label: 'Inscriptions & renseignements (Théâtre du Fard)',
        text: 'contact@lefard.fr · 07 80 99 77 54 — Maison des Associations, Bouloc (31).',
        linkUrl: 'https://theatredufard.fr/evenement/clown-et-improvisation',
        linkLabel: 'Voir la fiche sur theatredufard.fr ↗',
      },
    ],
    ctaLabel: 'S’inscrire via le Théâtre du Fard ↗',
  },

  'saint-jory': {
    slug: 'saint-jory',
    tagline: 'Partenariat Théâtre du Fard · Saison 2026–2027',
    heroSubtitle:
      'Venez chausser le « plus petit masque du monde » à la Salle Convivencia : en formule hebdomadaire le lundi soir ou en cycle mensuel de week-ends, jusqu’à la création d’un spectacle.',
    durationBadge: 'Hebdomadaire (Lundi) ou 1 week-end / mois · Création en fin de saison',
    introHeading: 'Explorer le clown et créer un spectacle en troupe',
    introParagraphs: [
      'Le clown est un être naïf, curieux, toujours prêt à jouer et à vivre intensément. Il ne s’agit pas d’apprendre « à faire le clown », mais d’explorer, dans nos sensations et notre corps, toutes les potentialités créatrices de jeu et d’improvisation.',
      'Nous insistons sur le processus de « désapprentissage » : se défaire de notre environnement qui pousse bien souvent à la performance et à la « réussite », alors que pour le clown, tout échec est un cadeau et une source d’amusement.',
      'Les ateliers de Saint-Jory sont proposés en partenariat avec le Théâtre du Fard en deux formules complémentaires — chacune limitée à 8 participant·e·s pour un accompagnement attentif.',
    ],
    sections: [
      {
        title: 'Deux formules au choix à Saint-Jory',
        subtitle: 'Salle Convivencia · Reprise en septembre 2026',
        layout: 'cards',
        items: [
          {
            heading: 'Formule 1 · Atelier Hebdomadaire (Lundi soir, 19h30–22h30)',
            text: 'Hors vacances scolaires, avec une séance découverte gratuite pour essayer avant de s’engager. La démarche alterne jeux collectifs, échauffement corporel et vocal, éveil des sensations, exercices fondamentaux et improvisations (solo, duo, trio…).',
            subitems: [
              'De mars à juin : mise en scène d’une création unique de clown-théâtre',
              'Tarif saison : 480 € (15 € d’adhésion + 465 € de participation au projet de création)',
              'Règlement échelonné possible (trimestriel ou mensuel) et tarif réduit sur demande',
            ],
          },
          {
            heading: 'Formule 2 · Cycle Week-ends (1 week-end par mois, sept. à mai)',
            text: 'Vivez une expérience collective, artistique et humaine autour du clown, cet être en mouvement perpétuel. Le premier week-end est un week-end découverte consacré aux bases et fondamentaux, suivi par l’exploration et la technique, puis la création d’un spectacle de février à juin.',
            subitems: [
              'Fil rouge de création : « Ça fait quoi, à un clown, de faire du théâtre ? »',
              'Horaires : samedi 10h00–17h30 (et temps de week-end dédiés)',
              'Tarif saison : 600 € (15 € d’adhésion + 585 € de participation au projet), paiement en plusieurs fois & tarif réduit possibles',
            ],
          },
        ],
      },
      {
        title: 'Comment se déroule la saison ?',
        subtitle: 'Une progression en deux temps',
        layout: 'cards',
        items: [
          {
            heading: 'Volet A · De septembre à février — La vie de la troupe',
            text: 'Exploration des fondamentaux du clown, jeux collectifs, éveil corporel et vocal, improvisations solo, duo et trio. Les séances sont animées par l’équipe pédagogique de l’association.',
          },
          {
            heading: 'Volet B · De mars à juin — La création scénique',
            text: 'Un·e metteur·euse en scène professionnel·le accompagne la troupe dans la mise en scène et la création d’un spectacle de clown-théâtre jusqu’aux représentations devant le public.',
          },
        ],
      },
    ],
    audienceTitle: 'À qui s’adressent ces ateliers ?',
    audiencePoints: [
      'Adultes à partir de 18 ans, ouvert à toutes et tous, avec ou sans expérience préalable.',
      'Petits groupes limités à 8 participant·e·s par formule.',
      'Première séance (hebdomadaire) ou premier week-end découverte pour rencontrer la troupe avant de finaliser votre adhésion.',
    ],
    practicalNotes: [
      {
        label: 'Tarif réduit & paiement échelonné',
        text: 'Participation réduite disponible pour les demandeur·euses d’emploi, étudiant·es, multi-ateliers ou situations particulières. Paiement en plusieurs fois possible.',
      },
      {
        label: 'Inscriptions (Théâtre du Fard)',
        text: 'Les pré-inscriptions et dossiers d’adhésion se font directement sur le site du Théâtre du Fard.',
        linkUrl: 'https://theatredufard.fr/evenement/atelier-clown-adultes',
        linkLabel: 'Voir la fiche Hebdomadaire sur theatredufard.fr ↗',
      },
    ],
    ctaLabel: 'S’inscrire via le Théâtre du Fard ↗',
  },

  'begles-stage-clown-et-tarot': {
    slug: 'begles-stage-clown-et-tarot',
    tagline: 'Stage Thématique · Clown & Archétypes',
    heroSubtitle:
      'Un week-end singulier en petit comité pour croiser l’univers symbolique du Tarot et la vérité immédiate du clown de théâtre.',
    durationBadge: 'Week-end · 20 & 21 Février 2027 · Petit groupe de 8',
    introHeading: 'Quand les arcanes du Tarot inspirent le jeu clownesque',
    introParagraphs: [
      'Le Mat, le Bateleur, la Papesse, l’Impératrice, l’Hermite, la Maison Dieu… Les grandes figures du Tarot sont des archétypes universels, traversés par le désir, le doute, la chute et la métamorphose — autant de territoires familiers au clown.',
      'Le temps d’un week-end au Complexe Langevin de Bègles, ce stage propose aux clowns déjà aguerris d’utiliser les cartes comme déclencheurs poétiques, miroirs ludiques et moteurs d’improvisation. Un terrain d’exploration audacieux où le symbolique rencontre l’absurde, le sensible et le rire.',
    ],
    invitationsTitle: 'Pendant ce week-end d’exploration approfondie, vous serez invité·e à :',
    invitations: [
      'Piocher dans la richesse symbolique des arcanes pour nourrir votre imaginaire',
      'Incarner des états, des postures et des quêtes inattendues avec le nez rouge',
      'Laisser le hasard du tirage surprendre votre clown et casser vos automatismes',
      'Explorer la frontière fertile entre poésie, profondeur et burlesque',
    ],
    sections: [
      {
        title: 'Les axes d’exploration',
        subtitle: 'Un laboratoire créatif pour clowns confirmés',
        layout: 'cards',
        items: [
          {
            heading: 'Les arcanes comme partition de jeu',
            text: 'Traduire une image, une énergie ou un archétype en état corporel, en rythme et en impulsion immédiate sur le plateau.',
          },
          {
            heading: 'Improvisations tirées au sort',
            text: 'Utiliser le tirage comme contrainte créative pour lancer des solos ou des duos imprévisibles, où le clown doit composer avec ce qui lui tombe dessus.',
          },
          {
            heading: 'Profondeur & décalage',
            text: 'Jouer avec le contraste entre la solennité des symboles et la naïveté jubilatoire du clown pour faire surgir des moments de grâce et d’humour.',
          },
        ],
      },
      {
        title: 'Objectifs du stage',
        layout: 'checklist',
        items: [
          { text: 'Renouveler sa palette de jeu et sortir de ses zones de confort habituelles.' },
          { text: 'Approfondir l’écoute de ses impulsions et la précision de son état clownesque.' },
          { text: 'Nourrir l’écriture spontanée en solo et en duo grâce à un support symbolique.' },
          { text: 'Profiter d’un temps de plateau généreux grâce au format intimiste (8 personnes max).' },
        ],
      },
    ],
    audienceTitle: 'À qui s’adresse ce stage ?',
    audiencePoints: [
      'Aux adultes ayant déjà une expérience confirmée du jeu clownesque.',
      'Aucune connaissance préalable du Tarot n’est nécessaire : les cartes servent avant tout de tremplin poétique et théâtral.',
      'Groupe volontairement restreint à 8 participants pour un accompagnement sur-mesure.',
    ],
    whatToBring: [
      'Une tenue souple et confortable pour le jeu',
      'Votre nez de clown et, si vous le souhaitez, quelques éléments de costume',
      'Votre jeu de Tarot si vous en possédez un (facultatif, des jeux seront sur place)',
    ],
    ctaLabel: 'Me pré-inscrire au stage Clown et Tarot',
  },
};

export function getWorkshopDetail(slug: string): WorkshopMarketingDetail | undefined {
  return WORKSHOP_DETAILS[slug];
}

export function hasWorkshopDetail(slug: string): boolean {
  return slug in WORKSHOP_DETAILS;
}
