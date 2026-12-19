import type { OrgKey, ToolKey } from './tools'

// ────────────────────────────────────────────────────────────────
//  CONTENU DU SITE : tout le texte modifiable est ici.
//  Les passages marqués « à valider » ont été rédigés pour vous :
//  relisez-les avant de les considérer comme définitifs.
// ────────────────────────────────────────────────────────────────

export type Audience = 'recruteur' | 'client' | 'curieux'

export const site = {
  name: 'Xavier Tinel',
  first: 'Xavier',
  last: 'Tinel',
  role: 'Ingénieur · Data Scientist · Conseil en stratégie énergie',
  city: 'Paris',
  timeZone: 'Europe/Paris',
  email: 'tejada.xavier@gmail.com',
  links: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/xavier-tinel/' },
    { label: 'GitHub', url: 'https://github.com/xaviertinel' },
  ],

  /** Statut affiché en haut du site (à valider) */
  status: 'Ouvert aux opportunités et aux missions courtes',

  /** Le hero change selon le visiteur */
  hero: {
    recruteur: {
      kicker: 'Pour les recruteurs',
      line: "Ingénieur Centrale, consultant et data scientist : je parle aussi bien aux opérateurs de terrain qu'au comité de direction.",
      cta: { label: 'Voir le parcours', to: '/recruteurs' },
      alt: { label: 'Télécharger le CV', cv: true },
    },
    client: {
      kicker: 'Pour les entreprises',
      line: "Vous avez des données énergie et une décision à prendre ? J'en fais un outil clair, en quelques semaines.",
      cta: { label: 'Voir les offres', to: '/missions' },
      alt: { label: 'Décrire mon projet', to: '/contact?sujet=mission' },
    },
    curieux: {
      kicker: 'Pour les curieux',
      line: "J'explore l'énergie avec des données, des jeux et des articles. Tout est interactif, rien n'est à vendre.",
      cta: { label: 'Jouer avec les démos', to: '/projets' },
      alt: { label: 'Outils gratuits', to: '/ressources' },
    },
  } satisfies Record<Audience, unknown>,

  manifesto:
    "Les données de l'énergie sont *énormes,* *bruitées* et éparpillées. Les décisions, elles, doivent tenir sur *une* *page.* Mon métier : faire le chemin entre les deux, avec le terrain, un modèle solide et une synthèse que tout le monde comprend.",

  kpis: [
    { value: 11, suffix: '', label: 'missions de conseil' },
    { value: 7, suffix: '', label: "acteurs de l'énergie accompagnés" },
    { value: 100, prefix: '', suffix: '\u00a0M€', label: "d'encours assainis à l'ONEE" },
    { value: 50, suffix: '+', label: 'indicateurs construits avec le terrain' },
  ],

  method: [
    {
      n: '01', title: 'Le terrain',
      text: "Je construis les indicateurs avec celles et ceux qui les utiliseront. Un chiffre que le terrain ne reconnaît pas ne sert à rien : je passe du temps en atelier, sur site, au téléphone avec les opérateurs.",
      out: 'Livrable : un référentiel d’indicateurs écrit et validé',
    },
    {
      n: '02', title: 'Le modèle',
      text: "Python, SQL, machine learning, économétrie ou simulation Monte Carlo : je choisis l'outil le plus simple qui répond à la question, et j'affiche son incertitude plutôt que de la cacher.",
      out: 'Livrable : un modèle documenté, testé, réutilisable',
    },
    {
      n: '03', title: 'La synthèse',
      text: "Un tableau de bord ou une note qui tient en une page, pensé pour la personne qui décide. Puis une passation propre : mode opératoire, code commenté, formation des équipes.",
      out: 'Livrable : la décision, et les équipes autonomes',
    },
  ],

  about: [
    "Je travaille là où la stratégie rencontre la donnée. Depuis 2022, chez BearingPoint, j'ai mené onze missions pour sept acteurs de l'énergie : production nucléaire, réseau de distribution, régulation, renouvelables, et un opérateur national au Maroc.",
    "Mon métier : transformer des bases volumineuses et des questions floues en décisions claires, pour des directions des opérations, de la stratégie ou des finances. Ingénieur CentraleSupélec, diplômé de l'ESCP, je suis aussi à l'aise dans un notebook Python que devant un comité exécutif.",
    "En dehors des missions, je m'engage pour la cause animale, je pratique le judo et j'écris sur les liens entre énergie et vivant. Français et espagnol sont mes deux langues maternelles.",
  ],

  /** Arguments pour un recruteur (à valider) */
  pitch: [
    { title: 'Double compétence', text: "Ingénieur et diplômé d'école de commerce : je fais le modèle et je le défends en comité." },
    { title: 'Ancré dans le terrain', text: 'Mes indicateurs sont construits avec les opérateurs. Ils sont utilisés, pas seulement livrés.' },
    { title: "Spécialiste de l'énergie", text: 'Nucléaire, réseau, renouvelables, régulation, mobilité électrique : je connais les métiers et leurs contraintes.' },
    { title: 'Transmission', text: "J'encadre, je documente, je passe la main. Les équipes restent autonomes après mon départ." },
  ],

  /** Postes recherchés (à valider) */
  looking: ['Data Scientist énergie', 'Consultant senior stratégie et data', 'Responsable analytique, transition énergétique'],

  recruiterFaq: [
    { q: 'Quel type de poste recherchez-vous ?', a: "Un rôle où la donnée sert directement une décision : data science appliquée à l'énergie, conseil en stratégie et data, ou pilotage de la performance dans une entreprise du secteur. À valider." },
    { q: 'Où pouvez-vous travailler ?', a: 'Basé à Paris, mobile en France et à l’international. Habitué au travail hybride et aux missions sur site. À valider.' },
    { q: 'Quelles langues parlez-vous ?', a: 'Français et espagnol (langues maternelles, double nationalité), anglais courant professionnel.' },
    { q: 'Pouvez-vous encadrer une équipe ?', a: "Oui : j'ai encadré des équipes projet de 5 à 10 personnes et assuré le PMO de plusieurs missions." },
  ],

  skills: [
    { label: 'Data science', level: 5, items: ['Python', 'pandas', 'scikit-learn', 'Statistiques', 'Monte Carlo'] },
    { label: 'Données & SQL', level: 4, items: ['SQL', 'Qualité de données', 'Modèles en étoile', 'API'] },
    { label: 'Visualisation', level: 5, items: ['Power BI', 'Tableau', 'Excel avancé', 'Data storytelling'] },
    { label: 'Stratégie énergie', level: 5, items: ['TCO', 'Trajectoires bas-carbone', "Plans d'investissement", 'Veille'] },
    { label: 'Management', level: 4, items: ['Équipes de 5 à 10', 'PMO', 'Ateliers', 'Passation'] },
  ],

  stack: ['python', 'pandas', 'sklearn', 'numpy', 'scipy', 'jupyter', 'sql', 'powerbi', 'tableau', 'excel', 'git', 'react', 'typescript'] as ToolKey[],

  /** Parcours antichronologique */
  experience: [
    {
      title: 'Consultant en stratégie', org: 'BearingPoint', logo: 'bearingpoint' as OrgKey,
      date: '2022 · aujourd’hui', place: 'Paris, La Défense', current: true,
      points: [
        "11 missions chez 7 acteurs de l'énergie",
        'Newsletter hebdomadaire « Sustainability in utilities »',
        'Livre blanc « Impact des EnR sur le vivant »',
      ],
    },
    {
      title: 'Data Scientist, direction des opérations', org: 'EDF, nucléaire', logo: 'edf' as OrgKey,
      date: '2025 · aujourd’hui', place: 'Île-de-France', current: true, project: 'edf-maintenance-cnpe',
      points: ['Vision stratégique de la maintenance des CNPE', '50+ indicateurs définis avec le terrain', 'Tableau de bord décisionnel Power BI'],
    },
    {
      title: 'Data Scientist, direction stratégique', org: 'Enedis', logo: 'enedis' as OrgKey,
      date: '2025 · aujourd’hui', place: 'Paris, La Défense', current: true, project: 'enedis-veille-mobilite',
      points: ['Électrification de la flotte interne', 'Répartition territoriale de 75\u00a0M€ par an', 'Analyses prédictives des usages'],
    },
    {
      title: 'Conseiller de la direction financière', org: 'ONEE, Maroc', logo: 'onee' as OrgKey,
      date: '2023 · 2024', place: 'Casablanca', project: 'onee-rapprochement-inventaire',
      points: ['Rapprochement comptable par IA', '100\u00a0M€+ d’encours résorbés', "Plan d'investissement résilient au climat"],
    },
    {
      title: 'Analyste, domaine opérations', org: 'DGEC / CRE', logo: 'cre' as OrgKey,
      date: '2022 · 2023', place: 'Hauts-de-France', project: 'cre-dgec-monte-carlo-irve',
      points: ['Prévision de consommation à 2030 par ML', 'Économétrie des activités (200\u00a0M€, 800 agents)', 'Dimensionnement d’un plan à moyen terme'],
    },
    {
      title: 'Data Scientist R&D', org: 'EDF Power Solutions', logo: 'edfps' as OrgKey,
      date: '2021 · 2022', place: 'Montpellier', project: 'edf-ps-prediction-eolien',
      points: ['Prédiction de production éolienne', 'Données météo par API, préparation SQL', 'KPI sous Tableau et passation'],
    },
  ],

  education: [
    { title: 'Ingénieur Centrale Paris', org: 'CentraleSupélec', logo: 'centralesupelec' as OrgKey, date: '2017 · 2020', note: 'Production durable, avec AgroParisTech' },
    { title: 'Master in Management', org: 'ESCP Business School', logo: 'escp' as OrgKey, date: '2018 · 2020', note: 'Transitions énergétiques, Turin et Londres' },
  ],

  certifications: [
    { name: "Politique et économie de l'énergie internationale", org: 'Sciences Po' },
    { name: "L'énergie au 21ᵉ siècle", org: 'Mines Paris' },
    { name: 'Modèles graphiques probabilistes', org: 'Stanford University' },
    { name: "Excel TCD, cas réels de l'industrie", org: 'Microsoft' },
    { name: 'Altruisme efficace', org: 'Princeton University' },
  ],

  languages: [
    { name: 'Français', level: 'Langue maternelle' },
    { name: 'Espagnol', level: 'Langue maternelle' },
    { name: 'Anglais', level: 'Courant professionnel' },
  ],

  passions: [
    { name: 'Cause animale', text: "Soins aux animaux sauvages à l'école vétérinaire d'Alfort, co-fondateur de Cœur d'Artichaud (maraudes pour les animaux de ville)." },
    { name: 'Judo', text: 'Discipline, résilience, respect : des valeurs qui servent aussi en mission.' },
    { name: 'Jeux de stratégie', text: "D'où MathWare, et le mode jeu caché sur ce site." },
    { name: 'Guitare', text: 'Pour couper les écrans le soir.' },
  ],

  /** Offres pour les entreprises (à valider : durées et contenus indicatifs) */
  offers: [
    {
      id: 'diagnostic', n: '01', title: 'Diagnostic data express', duration: '5 jours',
      pitch: "Vous avez des données mais pas de vue d'ensemble. En une semaine, je cartographie vos sources, mesure leur qualité et vous remets une feuille de route priorisée.",
      deliverables: ['Cartographie des sources', 'Score de qualité par jeu de données', '10 actions rapides', 'Feuille de route à 6 mois'],
      for: 'PME de l’énergie, collectivités, directions métier',
      example: 'onee-rapprochement-inventaire',
    },
    {
      id: 'dashboard', n: '02', title: 'Tableau de bord décisionnel', duration: '3 à 6 semaines',
      pitch: "Des indicateurs construits avec vos équipes, un modèle de données propre et un tableau de bord que la direction ouvre vraiment.",
      deliverables: ['Référentiel d’indicateurs', 'Modèle de données', 'Tableau de bord Power BI ou web', 'Formation et passation'],
      for: 'Directions des opérations, de la performance, financières',
      example: 'edf-maintenance-cnpe',
    },
    {
      id: 'forecast', n: '03', title: 'Modèle de prévision', duration: '4 à 8 semaines',
      pitch: "Production, consommation, demande, budget : un modèle de machine learning ou de simulation, avec son incertitude, branché sur vos données.",
      deliverables: ['Modèle entraîné et validé', 'Scénarios P10 · P50 · P90', 'Code documenté', 'Suivi de l’erreur'],
      for: 'Producteurs, gestionnaires de réseau, fournisseurs',
      example: 'edf-ps-prediction-eolien',
    },
    {
      id: 'strategy', n: '04', title: 'Étude économique et trajectoire', duration: '2 à 4 semaines',
      pitch: "Électrifier une flotte, décarboner une activité, prioriser des investissements : un modèle économique clair et une trajectoire chiffrée.",
      deliverables: ['Modèle TCO ou coût d’abattement', 'Trajectoire année par année', 'Note de synthèse d’une page', 'Support de comité'],
      for: 'Directions stratégie, RSE, flottes',
      example: 'enedis-veille-mobilite',
    },
  ],

  process: [
    { n: '01', title: 'Appel découverte', time: '30 min, offert', text: 'Vous m’expliquez la décision à prendre. Je vous dis honnêtement si je peux aider.' },
    { n: '02', title: 'Proposition écrite', time: 'sous 48 h', text: 'Périmètre, livrables, calendrier et prix forfaitaire, sur une page.' },
    { n: '03', title: 'Livraisons courtes', time: 'chaque semaine', text: 'Un point hebdomadaire et quelque chose de concret à montrer à chaque fois.' },
    { n: '04', title: 'Passation', time: 'à la fin', text: 'Code, documentation et formation : vous repartez autonomes.' },
  ],

  promises: [
    { title: 'Vos données restent chez vous', text: 'Je travaille dans votre environnement, sous accord de confidentialité.' },
    { title: 'Un interlocuteur unique', text: 'Pas de sous-traitance : la personne qui cadre est celle qui livre.' },
    { title: 'Tout est livré', text: 'Code source, modèle, documentation : rien ne reste dans une boîte noire.' },
    { title: 'Français, espagnol, anglais', text: 'Missions possibles en France, en Espagne, en Amérique latine et au Maghreb.' },
  ],

  clientFaq: [
    { q: 'Combien coûte une mission ?', a: 'Je travaille au forfait, par livrable, pour que le budget soit connu dès le départ. La proposition écrite arrive sous 48 h après l’appel découverte.' },
    { q: 'Mes données sont sensibles. Comment faites-vous ?', a: "Je signe un accord de confidentialité et je travaille dans votre environnement. Les démos de ce site tournent toutes sur des données synthétiques : rien de client n'y figure." },
    { q: 'Vous travaillez avec quels outils ?', a: 'Ceux que vous avez déjà, de préférence : Power BI, Excel, Python, SQL, Tableau. Je peux aussi livrer un outil web léger quand c’est plus simple.' },
    { q: 'Je suis une petite structure, est-ce pour moi ?', a: 'Oui. Le diagnostic express est pensé pour ça : cinq jours, un livrable clair, et vous décidez ensuite.' },
  ],

  marquee: ['Python', 'Machine learning', 'Power BI', 'SQL', 'Monte Carlo', 'TCO', 'Trajectoires bas-carbone', 'Économétrie', 'Data storytelling', 'PMO'],
}
