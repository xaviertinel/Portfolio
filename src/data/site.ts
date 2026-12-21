import type { IconName } from '../components/Icon'
import type { OrgKey, ToolKey } from './tools'
import type { FlatName } from '../components/Fluent'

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
      cta: { label: 'Voir le parcours', short: 'Le parcours', to: '/a-propos' },
      alt: { label: 'Télécharger le CV', short: 'Le CV', cv: true },
    },
    client: {
      kicker: 'Pour les entreprises',
      line: "Vous avez des données énergie et une décision à prendre ? J'en fais un outil clair, en quelques semaines.",
      cta: { label: 'Voir les offres', short: 'Les offres', to: '/missions' },
      alt: { label: 'Décrire mon projet', short: 'Mon projet', to: '/contact?sujet=mission' },
    },
    curieux: {
      kicker: 'Pour les curieux',
      line: "J'explore l'énergie avec des données, des jeux et des articles. Tout est interactif, rien n'est à vendre.",
      cta: { label: 'Jouer avec les démos', short: 'Les démos', to: '/projets' },
      alt: { label: 'Outils gratuits', short: 'Outils gratuits', to: '/ressources' },
    },
  } satisfies Record<Audience, unknown>,

  manifesto:
    "Un réseau électrique produit des *millions* de mesures par jour. Un comité de direction en lit *une* *page.* Mon travail se joue entre les deux : écouter le terrain, construire le modèle, chiffrer l'incertitude, puis ne garder que ce qui *change* *la* *décision.*",

  /** Quatre chiffres pour me présenter. */
  kpis: [
    { value: 11, suffix: '', label: "missions de conseil dans l'énergie et le transport" },
    { value: 5, suffix: '\u00a0ans', label: "d'expérience, dont 4 sur des projets de R&D" },
    { value: 7, suffix: '', label: 'grands acteurs accompagnés, d’EDF à SNCF Réseau' },
    { value: 3, suffix: '', label: 'langues de travail : français, espagnol, anglais' },
  ],

  /** Méthode : chaque étape liste ses livrables, avec une icône plate ou le logo de l'outil. */
  method: [
    {
      n: '01', title: 'Le terrain',
      text: "Avant la première ligne de code, je vais voir celles et ceux qui vivent le problème. Les indicateurs s'écrivent avec eux, pas pour eux.",
      out: [{ icon: 'busts', label: 'Ateliers' }, { icon: 'pin', label: 'Visites de site' }, { icon: 'clipboard', label: 'Référentiel d’indicateurs' }],
    },
    {
      n: '02', title: 'Le modèle',
      text: "L'outil le plus simple qui répond à la question, du tableur à la simulation. Chaque résultat sort avec sa marge d'erreur.",
      out: [{ tool: 'python' }, { tool: 'excel' }, { tool: 'sql' }, { icon: 'die', label: 'Monte Carlo' }],
    },
    {
      n: '03', title: 'La synthèse',
      text: "Une page pour la personne qui décide. Puis le code commenté et une formation, pour que l'équipe continue sans moi.",
      out: [{ tool: 'powerbi' }, { icon: 'page', label: 'Note d’une page' }, { icon: 'cap', label: 'Formation' }],
    },
  ] as { n: string; title: string; text: string; out: ({ icon: FlatName; label: string } | { tool: ToolKey })[] }[],

  /** Accroche de la page À propos, mots-clés en gras. */
  lead: "Je travaille là où la **stratégie** rencontre la **donnée**. Depuis 2022, 11 missions de conseil pour 7 grands acteurs de l’**énergie** et du **transport**, après un poste de **data scientist** R&D chez EDF Renouvelables.",
  about: [
    "Je travaille là où la stratégie rencontre la donnée. Depuis 2022, chez BearingPoint, j'ai mené onze missions pour sept grands acteurs de l'énergie et du transport : production nucléaire, réseau de distribution, régulation, ferroviaire, aérien, transport francilien, et un opérateur national au Maroc.",
    "Avant le conseil, j'étais data scientist R&D chez EDF Renouvelables, à prédire la production des parcs éoliens. Aujourd'hui, je conduis pour Enedis un programme de recherche de trois ans sur l'électrification des flottes, et je construis pour EDF la vision stratégique de la maintenance du parc nucléaire.",
    "Ingénieur Centrale Paris (spécialité production durable, avec AgroParisTech), je suis aussi à l'aise dans un notebook Python que devant un comité exécutif. Français et espagnol sont mes deux langues maternelles ; j'ai la double nationalité.",
    "En dehors des missions : co-fondateur et président de Cœur d'Artichaud depuis 2021, ambassadeur du Pacte européen pour le climat, référent RSE de mon équipe. Et du judo, de l'escalade, de la guitare.",
  ],

  /** Recommandations publiques (LinkedIn) */
  quotes: [
    { text: "Solides compétences scientifiques et qualités rédactionnelles, qui soulignent ses capacités à communiquer et à synthétiser son travail. Une attitude positive et le sens du travail en équipe.", by: 'Wassim B. M.', role: 'Recommandation LinkedIn, projets d’études' },
    { text: 'A very open-minded person, with very good team spirit and seriousness.', by: 'Matthieu C.', role: 'Recommandation LinkedIn' },
  ],

  /** Arguments pour un recruteur (à valider) */
  pitch: [
    { title: 'Double compétence', text: "Ingénieur Centrale et consultant en stratégie : je construis le modèle et je le défends en comité de direction." },
    { title: 'Ancré dans le terrain', text: "Mes indicateurs sont construits en atelier avec les opérateurs. Plus de 50 indicateurs adoptés par les équipes d’EDF." },
    { title: 'Énergie et transport', text: 'Nucléaire, réseau, éolien, régulation, ferroviaire, aérien, flottes électriques : je connais les métiers, leurs données et leurs contraintes.' },
    { title: 'Recherche appliquée', text: "Trois ans de recherche (CIR) sur l'électrification des flottes, 60+ expérimentations analysées : je sais ce qui marche vraiment sur le terrain." },
    { title: 'Transmission', text: "J'encadre des équipes de 5 à 10 personnes, je documente, je passe la main. Les équipes restent autonomes après mon départ." },
  ],

  /** Postes recherchés (à valider) */
  looking: ['Data Scientist énergie', 'Consultant stratégie et data', 'Lead data, mobilité électrique', 'Responsable analytique, transition énergétique'],

  recruiterFaq: [
    { q: 'Quel type de poste recherchez-vous ?', a: "Un rôle où la donnée sert directement une décision : data science appliquée à l'énergie, conseil en stratégie et data, ou pilotage de la performance dans une entreprise du secteur." },
    { q: 'Où pouvez-vous travailler ?', a: 'Basé à Paris, mobile en France et à l’international. Habitué au travail hybride et aux missions sur site.' },
    { q: 'Quelles langues parlez-vous ?', a: 'Français et espagnol (langues maternelles, double nationalité), anglais courant : deux ans de vie et de travail à Londres.' },
    { q: 'Pouvez-vous encadrer une équipe ?', a: "Oui : j'ai encadré des équipes projet de 5 à 10 personnes et assuré le PMO de plusieurs missions." },
  ],

  skills: [
    { label: 'Data science', icon: 'spark', level: 5, demo: 'edf-ps-prediction-eolien',
      pitch: 'Je transforme des données brutes en **prévisions** et en **décisions chiffrées**.',
      items: ['Python', 'Machine learning', 'Statistiques', 'Monte Carlo', 'Prévision'] },
    { label: 'Qualité des données', icon: 'db', level: 5, demo: 'sncf-reseau-qualite-donnees',
      pitch: 'Je rends des bases **fiables** avant de les faire parler : doublons, trous, incohérences.',
      items: ['Nettoyage', 'Fiabilisation', 'Rapprochement', 'Gouvernance'] },
    { label: 'Visualisation', icon: 'bars', level: 5, demo: 'edf-maintenance-cnpe',
      pitch: 'Je fais des **tableaux de bord** que les directions ouvrent vraiment.',
      items: ['Power BI', 'Excel avancé', 'Data storytelling', 'Indicateurs'] },
    { label: 'Stratégie', icon: 'target', level: 5, demo: 'eau-grand-lyon-secheresse',
      pitch: 'J’éclaire des **choix d’investissement** et des **arbitrages** avec des critères clairs.',
      items: ['Business case', 'Analyse multicritère', 'Aide à la décision', 'Benchmark'] },
    { label: 'Énergie', icon: 'bolt', level: 5, demo: 'trajectoire-carbone',
      pitch: 'Je connais les **métiers**, les **données** et les **enjeux** de la transition.',
      items: ['Trajectoire bas carbone', 'Mobilité électrique', 'TCO', 'Veille'] },
    { label: 'Encadrement', icon: 'team', level: 4, demo: 'enedis-veille-mobilite',
      pitch: 'J’ai piloté des équipes de **5 à 10 personnes** et animé des **ateliers** de direction.',
      items: ['Pilotage de projet', 'Ateliers', 'Équipes de 5 à 10', 'Passation'] },
  ] as { label: string; icon: IconName; level: number; demo: string; pitch: string; items: string[] }[],

  stack: ['python', 'jupyter', 'excel', 'powerbi', 'git', 'react'] as ToolKey[],

  /** Parcours antichronologique */
  experience: [
    {
      title: 'Consultant en stratégie, équipe Énergie et Transports', org: 'BearingPoint', logo: 'bearingpoint' as OrgKey,
      date: '2022 · aujourd’hui', place: 'Paris, La Défense', current: true, tags: ['energie', 'transport', 'data'],
      points: [
        "11 missions chez 7 acteurs de l'énergie et du transport",
        'Propositions commerciales et soutenances',
        'Newsletter hebdomadaire « Sustainability in utilities »',
        'Livre blanc « Impact des EnR sur le vivant »',
        "Référent RSE : bilan carbone des missions, initiatives pro bono",
      ],
    },
    {
      title: 'Data Scientist, direction des opérations', org: 'EDF, parc nucléaire', logo: 'edf' as OrgKey,
      date: '2025 · aujourd’hui', place: 'Val d’Europe', current: true, project: 'edf-maintenance-cnpe', tags: ['energie', 'data'],
      points: ['Vision stratégique de la maintenance des 18 CNPE', '50+ indicateurs définis en atelier avec les opérateurs', 'Bases volumineuses à fort enjeu de sûreté', 'Tableau de bord décisionnel Power BI'],
    },
    {
      title: 'Data Scientist, direction stratégique · programme de recherche (CIR)', org: 'Enedis', logo: 'enedis' as OrgKey,
      date: '2025 · aujourd’hui', place: 'Paris, La Défense', current: true, project: 'enedis-veille-mobilite', tags: ['energie', 'transport', 'data'],
      points: ["Recherche sur trois ans sur l'électrification des flottes", '60+ expérimentations analysées et retours d’expérience', 'Modèle de coût complet et clés de répartition du budget entre territoires', 'Analyses prédictives des usages réels, échanges avec les plus grandes flottes de VUL'],
    },
    {
      title: 'Conseiller de la direction financière', org: 'SNCF Réseau', logo: 'sncf' as OrgKey,
      date: '2023 · 2024', place: 'Paris', tags: ['transport', 'data'],
      points: ['1 600 projets de régénération de voies évalués sur 5 critères', 'Première allocation automatique du budget annuel de 3,2\u00a0Md€', '3 scénarios de cotation pour tester la robustesse du modèle'],
    },
    {
      title: 'Conseiller de la direction financière', org: 'ONEE, Maroc', logo: 'onee' as OrgKey,
      date: '2023 · 2024', place: 'Casablanca', project: 'onee-rapprochement-inventaire', tags: ['energie', 'data'],
      points: ['Outil de rapprochement comptable fiabilisant les actifs par IA', '100\u00a0M€+ d’encours anciens résorbés', "Plan d'investissement résilient aux aléas climatiques"],
    },
    {
      title: 'Data Scientist, direction stratégique', org: 'Aéroport de La Réunion', logo: 'aeroport' as OrgKey,
      date: '2023', place: 'Sainte-Marie, La Réunion', tags: ['transport', 'data'],
      points: ['Nouvelles liaisons à fort potentiel identifiées', 'Trajets à escale optimisés : jusqu’à 15\u00a0% de temps de vol en moins', 'Tableau de bord dynamique de connectivité'],
    },
    {
      title: 'Analyste, domaine opérations', org: 'DGEC / CRE', logo: 'cre' as OrgKey,
      date: '2022 · 2023', place: 'Hauts-de-France', project: 'cre-dgec-monte-carlo-irve', tags: ['energie', 'data'],
      points: ['Prévision de consommation à 2030 par machine learning', 'Économétrie des activités régionales (200\u00a0M€, 800 agents)', 'Chiffrage Monte Carlo des infrastructures de recharge'],
    },
    {
      title: 'AMOA, direction des achats', org: 'Île-de-France Mobilités', logo: 'idfm' as OrgKey,
      date: '2022 · 2023', place: 'Paris', tags: ['transport'],
      points: ['Consultation de prestations informatiques (Comutitres)', "Système d'évaluation technique et financière", 'Maintien négocié de 100+ prestataires, continuité assurée'],
    },
    {
      title: 'Data Scientist R&D, direction des opérations', org: 'EDF Renouvelables (EDF power solutions)', logo: 'edfps' as OrgKey,
      date: '2021 · 2022', place: 'Montpellier et Paris', project: 'edf-ps-prediction-eolien', tags: ['energie', 'data'],
      points: ['Prédiction de la production éolienne jusqu’à A+5 par ML', 'Données météo par API, préparation SQL de séries volumineuses', 'KPI sous Tableau, mode opératoire et passation'],
    },
  ],

  education: [
    { title: 'Ingénieur Centrale Paris', org: 'CentraleSupélec', logo: 'centralesupelec' as OrgKey, date: '2017 · 2020', note: 'Production durable, avec AgroParisTech' },
    { title: 'Licence de mathématiques et licence de physique', org: 'Sorbonne Université', logo: 'sorbonne' as OrgKey, date: '', note: '' },
  ],

  certifications: [
    { name: "Politique et économie de l'énergie internationale", org: 'Sciences Po', logo: 'sciencespo' as OrgKey },
    { name: 'Données et gouvernance urbaine', org: 'Sciences Po', logo: 'sciencespo' as OrgKey },
    { name: "L'énergie au 21ᵉ siècle", org: 'Mines Paris', logo: 'mines' as OrgKey },
    { name: 'Modèles graphiques probabilistes', org: 'Stanford University', logo: 'stanford' as OrgKey },
    { name: 'Aléatoire et probabilités (1 et 2)', org: 'École polytechnique', logo: 'polytechnique' as OrgKey },
    { name: 'Python avancé, pandas pour la data science', org: 'Python Software Foundation, LinkedIn', logo: 'python' as OrgKey },
    { name: "Excel TCD, cas réels de l'industrie", org: 'Microsoft', logo: 'microsoft' as OrgKey },
    { name: 'Altruisme efficace', org: 'Princeton University', logo: 'princeton' as OrgKey },
  ],

  languages: [
    { name: 'Français', level: 'Langue maternelle', flag: 'fr' as const },
    { name: 'Espagnol', level: 'Langue maternelle, double nationalité', flag: 'es' as const },
    { name: 'Anglais', level: 'Courant, deux ans à Londres', flag: 'gb' as const },
  ],

  engagement: [
    { name: "Cœur d'Artichaud", role: 'Co-fondateur et président, depuis 2021', text: 'Maraudes végétales : des invendus 100 % végétaux distribués aux personnes sans abri et à leurs animaux.' },
    { name: 'Pacte européen pour le climat', role: 'Ambassadeur', text: 'Réseau de la Commission européenne : ateliers et prises de parole sur la transition.' },
    { name: 'Campus animaliste', role: 'Co-fondateur', text: 'Structuration, trésorerie, chaîne vidéo et outils numériques de l’association.' },
    { name: 'Association Socrate', role: 'Parrain, 2010 · 2013', text: "Trois années d'accompagnement d'élèves en difficulté scolaire." },
  ],

  passions: [
    { name: 'Cause animale', text: "Soins aux animaux sauvages à l'école vétérinaire d'Alfort, maraudes avec Cœur d'Artichaud." },
    { name: 'Judo et escalade', text: 'Discipline, résilience, lecture de l’adversaire ou de la voie : des réflexes qui servent aussi en mission.' },
    { name: 'Jeux de stratégie', text: "D'où Math Rush, et le jeu Black-out caché dans ce site." },
    { name: 'Lecture et guitare', text: 'Une bibliothèque de 31 livres commentés, à parcourir sur ce site.' },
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
      for: 'Directions stratégie, RSE, gestionnaires de flottes (taxe annuelle incitative)',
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
    { q: 'Mes données sont sensibles. Comment faites-vous ?', a: "Je signe un accord de confidentialité et je travaille dans votre environnement. Les démos de ce site utilisent uniquement des données publiques ou fictives : rien de client n'y figure." },
    { q: 'Vous travaillez avec quels outils ?', a: 'Ceux que vous avez déjà, de préférence : Power BI, Excel, Python, SQL, Tableau. Je peux aussi livrer un outil web léger quand c’est plus simple.' },
    { q: 'Je suis une petite structure, est-ce pour moi ?', a: 'Oui. Le diagnostic express est pensé pour ça : cinq jours, un livrable clair, et vous décidez ensuite.' },
  ],

  /** Bandeau de mots-clés : du plus parlant pour un décideur au plus technique. */
  marquee: ['PMO', 'TCO', 'Storytelling', 'Tableaux de bord', 'Plans d’investissement', 'Trajectoires bas-carbone', 'Économétrie', 'IA', 'Power BI', 'Python', 'Monte Carlo'],
}
