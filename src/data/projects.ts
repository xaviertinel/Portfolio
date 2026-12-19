import type { OrgKey, ToolKey } from './tools'

// ────────────────────────────────────────────────────────────────
//  AJOUTER UN PROJET
//  Dupliquez un bloc et changez les valeurs. `demo` désigne la démo
//  interactive (voir src/demos/index.tsx), `viz` l'avant / après de
//  datavisualisation (voir src/demos/BeforeAfter.tsx).
//  Règle : aucune donnée client n'est publiée. Les démos utilisent des
//  données publiques (sources citées) ou fictives (signalées comme telles).
// ────────────────────────────────────────────────────────────────

export type DemoKey = 'cnpe' | 'fleet' | 'matching' | 'wind' | 'parking' | 'trajectory' | 'math'
export type Kind = 'Data & BI' | 'Machine learning' | 'Stratégie' | 'Produit'
export type DataNature = 'publiques' | 'fictives' | 'mixtes'

export type Source = { label: string; url: string }

export type Project = {
  /** Identifiant en kebab-case, sert d'URL : /projets/<slug> */
  slug: string
  title: string
  /** Titre court pour les listes */
  short: string
  tagline: string
  year: string
  role: string
  /** Entreprise cliente, ou nom du projet personnel */
  client: string
  org?: OrgKey
  sector: string
  kind: Kind
  /** Compétence démontrée, en deux ou trois mots */
  skill: string
  /** Métiers concernés */
  jobs: string
  context: string
  approach: string[]
  result: string
  metrics: { value: string; label: string }[]
  tools: ToolKey[]
  demo: DemoKey
  demoNote: string
  /** Nature des données utilisées dans la démo, et sources publiques */
  data: { nature: DataNature; note: string; sources: Source[] }
  /** Avant / après de datavisualisation : le raisonnement */
  viz?: { title: string; before: string; after: string; steps: string[] }
  featured?: boolean
}

export const projects: Project[] = [
  {
    slug: 'edf-maintenance-cnpe',
    client: 'EDF',
    org: 'edf',
    title: 'Piloter la maintenance des centrales nucléaires',
    short: 'Maintenance des CNPE',
    tagline: 'Dix-huit centrales, cinquante-sept réacteurs, une seule lecture de la maintenance : un tableau de bord construit avec le terrain.',
    year: '2025 · 2026',
    role: 'Data Scientist, direction des opérations',
    sector: 'Production nucléaire',
    kind: 'Data & BI',
    skill: 'Datavisualisation décisionnelle',
    jobs: 'Directions des opérations, responsables maintenance, pièces de rechange',
    context:
      "Le parc nucléaire français compte 18 centres nucléaires de production d'électricité (CNPE) et 57 réacteurs, répartis en paliers techniques (900, 1 300, 1 450 MW, EPR). Chaque site suivait ses propres indicateurs de maintenance avec ses propres définitions : impossible de comparer les sites, donc difficile d'arbitrer les moyens au niveau national.",
    approach: [
      "Ateliers avec les responsables des pièces de rechange et les équipes maintenance des sites : qui regarde quoi, pour décider quoi, à quelle fréquence",
      'Plus de 50 indicateurs métiers écrits noir sur blanc : définition, formule, source, seuil cible, propriétaire',
      'Traitement de bases volumineuses à fort enjeu de sûreté : doublons, ruptures de série, valeurs aberrantes, historisation',
      "Refonte des visuels selon la méthode Storytelling with Data (C. Nussbaumer Knaflic) : un message par écran, la couleur réservée à ce qui demande une action",
      'Modèle en étoile et tableau de bord Power BI à trois niveaux de lecture : direction, site, équipe',
    ],
    result:
      "Un référentiel d'indicateurs reconnu par le terrain et un tableau de bord utilisé en revue de performance. Les arbitrages se font sur les mêmes chiffres, du site au siège, et les écarts à la cible sautent aux yeux au lieu de se cacher dans un nuage de points.",
    metrics: [
      { value: '50+', label: 'indicateurs définis avec le terrain' },
      { value: '18', label: 'sites comparables sur une même échelle' },
      { value: '3', label: 'niveaux de lecture, du siège à l’équipe' },
    ],
    tools: ['powerbi', 'sql', 'python', 'pandas', 'excel'],
    demo: 'cnpe',
    demoNote: "Filtrez par palier ou par source froide, survolez un site : puissance, âge, nombre de réacteurs. Puis passez à l'avant / après du tableau de bord.",
    data: {
      nature: 'mixtes',
      note: "La carte et les caractéristiques des centrales sont publiques. Les niveaux de stock de pièces de rechange sont fictifs : ils reproduisent la forme du problème, jamais les chiffres réels.",
      sources: [
        { label: 'EDF, le parc nucléaire en exploitation', url: 'https://www.edf.fr/groupe-edf/nos-energies/nucleaire/notre-parc-nucleaire' },
        { label: 'ASNR, autorité de sûreté nucléaire et de radioprotection', url: 'https://www.asnr.fr' },
        { label: 'RTE, éCO2mix production par filière', url: 'https://www.rte-france.com/eco2mix' },
        { label: 'ODRÉ, registre national des installations', url: 'https://odre.opendatasoft.com' },
      ],
    },
    viz: {
      title: 'Taux de couverture du stock de pièces critiques, par site',
      before: "Une courbe reliant les sites entre eux, une couleur par site, aucune cible. Le lecteur doit deviner que relier Belleville à Blayais n'a aucun sens, et chercher lui-même qui est en difficulté.",
      after: 'Des barres triées, une ligne de seuil cible, vert au-dessus, rouge en dessous, et un titre qui dit la conclusion. En trois secondes, on sait quels sites traiter en premier.',
      steps: [
        'Atelier : « Quelle décision prenez-vous en regardant ce graphique ? » Réponse des responsables pièces de rechange : prioriser les réapprovisionnements.',
        'Une ligne relie des points ordonnés dans le temps. Les sites ne sont pas ordonnés : on passe aux barres.',
        'Tri décroissant, pour que le rang se lise sans effort.',
        'Seuil cible tracé, couleur réservée à l’écart : vert si conforme, rouge sinon.',
        'Titre actif : la phrase dit ce qu’il faut retenir, le graphique le prouve.',
      ],
    },
    featured: true,
  },
  {
    slug: 'enedis-veille-mobilite',
    client: 'Enedis',
    org: 'enedis',
    title: 'Électrifier une flotte d’intervention sans perdre une intervention',
    short: 'Électrification de la flotte',
    tagline: 'Trois ans de recherche, 60+ expérimentations sur site : ce qui marche vraiment pour passer une flotte de véhicules utilitaires à l’électrique.',
    year: '2025 · 2026',
    role: 'Data Scientist, direction stratégique · programme de recherche (CIR)',
    sector: 'Réseau de distribution, mobilité électrique',
    kind: 'Stratégie',
    skill: 'Recherche appliquée et modélisation économique',
    jobs: 'Gestionnaires de flottes, directions RSE et achats, transporteurs',
    context:
      "Enedis s'est fixé une flotte légère 100\u00a0% électrique en 2030. Derrière l'objectif, des milliers de véhicules utilitaires qui interviennent chaque jour sur le réseau, parfois en zone rurale, parfois en astreinte la nuit. La question n'est pas « faut-il électrifier ? » mais « comment le faire sans dégrader une seule intervention ».",
    approach: [
      'Programme de recherche sur trois ans, éligible au crédit d’impôt recherche (CIR)',
      'Analyse de 60+ expérimentations menées sur des sites pilotes : nouveaux véhicules, recharge pilotée, bornes partagées, gestion de l’astreinte. Retour d’expérience formalisé pour chacune : industrialiser, adapter ou abandonner',
      'Études statistiques sur les usages réels des véhicules par les techniciens : kilométrage journalier, temps d’immobilisation, profils de tournée',
      'Échanges avec les plus grandes flottes de véhicules utilitaires de France pour comparer les pratiques',
      'Modèle de coût total de possession (TCO) et répartition territoriale du budget annuel de 75\u00a0M€',
      'Travaux en cours : les poids lourds, où l’autonomie, la puissance de recharge et la masse des batteries changent tout',
    ],
    result:
      "Une trajectoire d'électrification chiffrée année par année, un budget réparti par territoire selon des critères explicites, et un catalogue des solutions éprouvées sur le terrain. La transition avance sans perte d’activité, parce que chaque choix technique a été testé avant d’être généralisé.",
    metrics: [
      { value: '60+', label: 'expérimentations analysées' },
      { value: '75\u00a0M€', label: 'de budget annuel réparti' },
      { value: '3 ans', label: 'de recherche (CIR)' },
    ],
    tools: ['python', 'pandas', 'sklearn', 'excel', 'powerbi'],
    demo: 'fleet',
    demoNote: "Entrez la taille de votre flotte : le simulateur calcule la taxe annuelle incitative si vous n'électrifiez pas assez vite, puis explorez les solutions testées sur le terrain.",
    data: {
      nature: 'mixtes',
      note: "Le barème de la taxe et les objectifs sont officiels. Les profils d'usage et les retours d'expérience sont présentés sous forme d'exemples types, sans aucune donnée interne d'Enedis.",
      sources: [
        { label: 'Ministère de la Transition écologique, verdissement du parc', url: 'https://www.ecologie.gouv.fr/politiques-publiques/verdissement-du-parc-automobile' },
        { label: 'CMS, loi de finances 2026 et flottes', url: 'https://cms.law/fr/fra/publication/verdissement-des-flottes-de-vehicules-legers-ce-que-prevoit-la-loi-de-finances-pour-2026' },
        { label: 'Programme Advenir (aides à la recharge)', url: 'https://advenir.mobi' },
        { label: 'data.gouv.fr, bornes de recharge (IRVE)', url: 'https://www.data.gouv.fr/fr/datasets/fichier-consolide-des-bornes-de-recharge-pour-vehicules-electriques/' },
      ],
    },
    viz: {
      title: 'Avancement de l’électrification, par territoire',
      before: 'Un camembert par région : des camemberts côte à côte, impossibles à comparer, sans repère de l’objectif.',
      after: 'Une barre par territoire, triée, avec la cible de l’année en trait et l’écart en couleur. On voit qui est en avance, qui décroche, et de combien.',
      steps: [
        "L'œil compare mal des angles, très bien des longueurs : on remplace les camemberts par des barres.",
        'Une seule échelle commune à tous les territoires.',
        'La cible de l’année est tracée : la question devient « suis-je au-dessus ? ».',
        'Les territoires en retard passent en rouge, le reste en vert : l’attention va à l’action.',
      ],
    },
    featured: true,
  },
  {
    slug: 'onee-rapprochement-inventaire',
    client: 'ONEE',
    org: 'onee',
    title: "Réconcilier l'inventaire physique et la comptabilité par l'IA",
    short: 'Rapprochement comptable par IA',
    tagline: "D'un côté ce qui existe sur le terrain, de l'autre ce qui figure dans SAP : un algorithme de rapprochement flou pour assainir 100\u00a0M€ d'encours.",
    year: '2023 · 2024',
    role: 'Conseiller de la direction financière',
    sector: 'Électricité et eau, Maroc',
    kind: 'Machine learning',
    skill: 'IA appliquée à la qualité des données',
    jobs: 'Directions financières, contrôle de gestion, gestion d’actifs',
    context:
      "L'Office national de l'électricité et de l'eau potable gère des actifs sur tout le Maroc : production, transport, distribution, foncier. L'inventaire physique et le registre des immobilisations dans SAP avaient divergé au fil des années : libellés abrégés, centres de coût réorganisés, pièces regroupées ou éclatées. Plus de 100\u00a0M€ d'encours anciens ne pouvaient être ni confirmés ni sortis du bilan.",
    approach: [
      'Entretiens avec les référents de tout le périmètre (villes, production, transport, distribution, foncier) pour comprendre comment chaque type d’actif est nommé, compté et rattaché',
      'Normalisation des libellés et détection des acronymes métier (TR → transformateur, PS → poste source, DJ → disjoncteur…)',
      'Score de rapprochement multicritère : similarité du libellé, localisation, centre de coût, cohérence de la valeur, taille (surface, volume, nombre de pièces)',
      'Traitement des cas sans correspondance : pièces trop petites pour être immobilisées seules, immobilisations sans pièce physique, regroupements',
      'Validation humaine des cas ambigus, priorisée par montant',
    ],
    result:
      "Plus de 100\u00a0M€ d'encours anciens résorbés, des comptes assainis et un outil réutilisable pour les inventaires suivants. Le même principe s'applique à toute base comptable qui a divergé du terrain.",
    metrics: [
      { value: '100\u00a0M€+', label: "d'encours anciens résorbés" },
      { value: '5', label: 'critères de rapprochement' },
      { value: '5', label: 'métiers rencontrés sur le terrain' },
    ],
    tools: ['python', 'pandas', 'sklearn', 'sql', 'excel'],
    demo: 'matching',
    demoNote: "Choisissez une pièce de l'inventaire : suivez la normalisation, la détection des acronymes, puis le score critère par critère. Bougez le seuil pour voir les cas basculer.",
    data: {
      nature: 'fictives',
      note: "Les actifs, libellés et montants sont inventés pour reproduire la forme du problème. Aucune donnée de l'ONEE n'est publiée.",
      sources: [
        { label: 'ONEE, présentation de l’office', url: 'https://www.one.org.ma' },
        { label: 'RapidFuzz, bibliothèque de rapprochement flou', url: 'https://github.com/rapidfuzz/RapidFuzz' },
      ],
    },
    viz: {
      title: 'Où en est l’assainissement des encours ?',
      before: 'Un tableau Excel de 40 000 lignes d’écarts, trié par numéro d’immobilisation. Personne ne sait ce qui reste à faire.',
      after: 'Une cascade : encours de départ, puis ce qui a été rapproché automatiquement, validé à la main, sorti du bilan, et ce qui reste. Le chemin parcouru et le reste à faire en une image.',
      steps: [
        "Question de la direction financière : « combien reste-t-il, et d'où vient le progrès ? »",
        'Une cascade montre une décomposition additive : exactement le besoin.',
        'Les étapes suivent le processus réel, de gauche à droite.',
        'Le reste à traiter est la seule barre en couleur vive.',
      ],
    },
    featured: true,
  },
  {
    slug: 'edf-ps-prediction-eolien',
    client: 'EDF Renouvelables',
    org: 'edfps',
    title: 'Prédire le vent, et choisir le bon modèle pour chaque question',
    short: 'Prédiction éolienne',
    tagline: 'Production du lendemain, productible à cinq ans, rafales extrêmes, jours dangereux : une question, un modèle, et la preuve que c’est le bon.',
    year: '2021 · 2022',
    role: 'Data Scientist R&D, direction des opérations',
    sector: 'Énergies renouvelables',
    kind: 'Machine learning',
    skill: 'Prévision et sélection de modèles',
    jobs: 'Exploitants éoliens, développeurs de projets, maintenance',
    context:
      "Un parc éolien vit de prévisions : combien produire demain pour le marché, combien sur vingt ans pour financer le projet, quand arrêter les machines avant un orage. Chaque question a sa propre échelle de temps et son propre coût d'erreur : il n'existe pas un modèle unique qui les sert toutes.",
    approach: [
      'Récupération des réanalyses météo ERA5 (Copernicus) et des prévisions par API, préparation SQL de séries temporelles volumineuses',
      'Un banc d’essai commun : mêmes données, même validation temporelle, mêmes métriques, pour comparer honnêtement les modèles',
      'Choix du modèle selon la question : gradient boosting pour le lendemain, régression de type MCP sur ERA5 pour le long terme, lois des extrêmes pour les rafales, classification à fort rappel pour les jours dangereux',
      'Restitution des indicateurs sous Tableau, mode opératoire de maintenance et passation aux équipes',
    ],
    result:
      "Des prévisions plus fiables, une cartographie de la ressource en vent pour mieux cibler les futurs parcs, et une alerte sur les journées à risque (rafales, foudre, grêle, givre) pour arrêter les pales ou envoyer la maintenance au bon moment.",
    metrics: [
      { value: 'A+5', label: 'horizon de prédiction' },
      { value: '4', label: 'questions, 4 familles de modèles' },
      { value: 'ERA5', label: 'réanalyse horaire depuis 1940' },
    ],
    tools: ['python', 'sklearn', 'numpy', 'sql', 'api', 'tableau'],
    demo: 'wind',
    demoNote: 'Choisissez une question : les modèles candidats s’affrontent sur le même jeu de test, et le vainqueur est expliqué. En bas, la ressource réelle par région.',
    data: {
      nature: 'mixtes',
      note: "La carte de ressource utilise le registre national des installations (production réelle des parcs de 12 MW et plus, fin 2024). Les séries de prévision et les scores des modèles sont simulés pour l'illustration.",
      sources: [
        { label: 'Copernicus, réanalyse ERA5', url: 'https://cds.climate.copernicus.eu/datasets/reanalysis-era5-single-levels' },
        { label: 'ODRÉ, registre national des installations au 31/12/2024', url: 'https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege-311224/' },
        { label: 'Global Wind Atlas (DTU)', url: 'https://globalwindatlas.info' },
        { label: 'Open-Meteo, API météo libre', url: 'https://open-meteo.com' },
      ],
    },
    viz: {
      title: 'Production prévue et réalisée',
      before: "Un tableau de chiffres journaliers : production prévue, production réalisée, écart en %. Trente lignes par mois, aucune tendance visible.",
      after: "La production réalisée en trait, la prévision avec sa bande d'incertitude, et les jours hors bande signalés. On voit quand le modèle se trompe, et si l'erreur est systématique.",
      steps: [
        "Pour une série temporelle, le temps va sur l'axe horizontal : on quitte le tableau.",
        "La prévision n'est pas un nombre mais une fourchette : on montre la bande P10 à P90.",
        "Seuls les jours hors de la bande sont marqués : ce sont eux qu'on analyse.",
        "L'erreur moyenne est écrite dans le titre, pas cachée dans une infobulle.",
      ],
    },
    featured: true,
  },
  {
    slug: 'cre-dgec-monte-carlo-irve',
    client: 'DGEC / CRE',
    org: 'cre',
    title: 'Chiffrer une borne de recharge avant de creuser',
    short: 'Coût des bornes par Monte Carlo',
    tagline: "Combien coûte vraiment l'équipement d'un parking ? Une maquette, des lois calibrées sur 3 000 affaires réelles, et des milliers de simulations.",
    year: '2022 · 2023',
    role: 'Analyste, domaine opérations',
    sector: 'Régulation, infrastructures de recharge',
    kind: 'Machine learning',
    skill: 'Simulation et quantification de l’incertitude',
    jobs: 'Gestionnaires de réseau, bailleurs, gestionnaires de parkings, collectivités',
    context:
      "Le coût d'une infrastructure de recharge dépend de mille détails : nombre de places, distance au tableau électrique, longueur de câble, parking intérieur ou extérieur, puissance appelée, besoin de renforcer le raccordement. Un chiffrage unique « au doigt mouillé » est presque toujours faux. La régulation avait besoin d'une fourchette crédible, pas d'un chiffre rond.",
    approach: [
      "Échanges avec les équipes métier, maquettes de parkings à l'appui : comment se construit vraiment une affaire, poste par poste",
      'Calibration d’une loi de probabilité par poste de coût (borne, génie civil, câble, tableau, raccordement, études) sur un historique d’environ 3 000 affaires réelles',
      "Historique trop mince pour certaines configurations : simulation Monte Carlo pour générer des milliers d'affaires plausibles et étendre le volume de données",
      'Restitution en fourchettes P10, P50, P90 et analyse de sensibilité : quel poste fait varier le total',
      'En parallèle : prévision de consommation à 2030 par machine learning et économétrie des activités régionales (200\u00a0M€, 800 agents)',
    ],
    result:
      "Une méthode de chiffrage qui donne une fourchette défendable plutôt qu'un chiffre unique, et qui montre où se loge l'incertitude. Les décideurs savent ce qui coûte cher, et ce qui coûte imprévisible.",
    metrics: [
      { value: '3 000', label: 'affaires réelles pour calibrer les lois' },
      { value: '4 000', label: 'simulations par chiffrage' },
      { value: 'P10 · P90', label: 'une fourchette, pas un chiffre' },
    ],
    tools: ['python', 'numpy', 'scipy', 'sklearn', 'excel'],
    demo: 'parking',
    demoNote: 'Dessinez votre parking : cliquez sur les places à équiper, déplacez le tableau électrique, choisissez intérieur ou extérieur. La fourchette de coût se recalcule en direct.',
    data: {
      nature: 'fictives',
      note: "Les fourchettes de prix sont des ordres de grandeur publics du marché français, pas les lois calibrées sur l'historique réel (confidentiel).",
      sources: [
        { label: 'Programme Advenir, barèmes d’aide', url: 'https://advenir.mobi' },
        { label: 'Enedis, recharge en immeuble collectif', url: 'https://www.enedis.fr' },
        { label: 'Avere-France, baromètre de la recharge', url: 'https://www.avere-france.org' },
      ],
    },
    viz: {
      title: 'Coût estimé d’un projet',
      before: 'Un seul chiffre en gros dans une case : « 48 000 € ». Aucune idée de la confiance qu’on peut lui accorder.',
      after: "L'histogramme des simulations, la médiane, la fourchette P10 à P90 surlignée, et une tornade des postes qui font varier le total.",
      steps: [
        'Un chiffre unique laisse croire à une certitude qui n’existe pas.',
        'On montre la distribution : sa forme dit si le risque est symétrique ou s’il y a une longue queue de surcoûts.',
        'P10, P50 et P90 sont nommés en langage clair : optimiste, probable, prudent.',
        'La tornade répond à « que dois-je préciser en premier ? ».',
      ],
    },
    featured: true,
  },
  {
    slug: 'trajectoire-carbone',
    client: 'Projet personnel',
    title: 'Construire une trajectoire bas-carbone',
    short: 'Trajectoire bas-carbone',
    tagline: 'Du bilan aux leviers, classés par coût de la tonne évitée.',
    year: '2025',
    role: 'Conception et développement',
    sector: 'Outil personnel',
    kind: 'Produit',
    skill: 'Synthèse stratégique',
    jobs: 'Directions RSE, consultants climat',
    context:
      "Les bilans carbone s'arrêtent souvent au constat. Je voulais un outil qui passe du « combien » au « quoi faire », en classant les leviers par coût de la tonne évitée.",
    approach: [
      'Bilan GES sur les scopes 1, 2 et 3',
      "Facteurs d'émission de la Base Empreinte de l'ADEME",
      'Courbe de coût d’abattement : leviers triés du plus rentable au plus cher',
      'Fonctionne entièrement en local : aucune donnée ne quitte le navigateur',
    ],
    result: "Un outil de travail qui sert de support d'atelier : on active des leviers et on voit en direct si la cible est atteinte, et à quel prix.",
    metrics: [
      { value: '3', label: 'scopes couverts' },
      { value: '−45\u00a0%', label: 'de cible à 2030' },
      { value: '0', label: 'donnée envoyée' },
    ],
    tools: ['react', 'typescript', 'd3', 'vite'],
    demo: 'trajectory',
    demoNote: "Activez des leviers : la trajectoire se rapproche de la cible et le coût net s'additionne.",
    data: {
      nature: 'fictives',
      note: "Entreprise fictive. Les ordres de grandeur des facteurs d'émission suivent la Base Empreinte.",
      sources: [{ label: 'ADEME, Base Empreinte', url: 'https://base-empreinte.ademe.fr' }],
    },
  },
  {
    slug: 'mathware',
    client: 'Projet personnel',
    title: 'MathWare, des maths en 5 secondes',
    short: 'MathWare',
    tagline: 'Des micro-jeux de mathématiques qui s’enchaînent de plus en plus vite.',
    year: '2025 · 2026',
    role: 'Game design et développement',
    sector: 'Jeu web',
    kind: 'Produit',
    skill: 'Sens du produit',
    jobs: 'Éducation, produit',
    context:
      "Faire aimer les maths sans exercices : estimer une pente, trouver le nombre premier, viser un angle, le tout en quelques secondes, avec une anecdote sur votre score à la fin.",
    approach: [
      'Boucle de jeu immédiate, sans écran de configuration',
      'Micro-jeux enchaînés, une vitesse qui augmente à chaque manche',
      'Un « Le saviez-vous ? » sur le nombre obtenu en fin de partie',
      'Moteur canvas en JavaScript pur, 23 Ko compressé',
    ],
    result: 'Un jeu qui se prend en main en trois secondes et se rejoue sans y penser. Prochaine étape : un mode histoire, des entiers naturels aux nombres complexes.',
    metrics: [
      { value: '8', label: 'micro-jeux' },
      { value: '23 Ko', label: 'de moteur de jeu' },
      { value: '3 s', label: 'pour comprendre une règle' },
    ],
    tools: ['javascript', 'vite', 'git'],
    demo: 'math',
    demoNote: 'Le vrai jeu, ici même. Cliquez pour lancer, la souris suffit.',
    data: { nature: 'fictives', note: 'Un jeu : pas de données.', sources: [] },
  },
]

export const getProject = (slug?: string) => projects.find((p) => p.slug === slug)
export const KINDS: Kind[] = ['Data & BI', 'Machine learning', 'Stratégie', 'Produit']
