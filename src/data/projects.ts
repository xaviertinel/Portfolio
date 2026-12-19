import type { OrgKey, ToolKey } from './tools'

// ────────────────────────────────────────────────────────────────
//  AJOUTER UN PROJET
//  Dupliquez un bloc et changez les valeurs. `demo` désigne la démo
//  interactive (voir src/demos/index.tsx). Les démos tournent sur des
//  données synthétiques : aucune donnée client n'est publiée.
// ────────────────────────────────────────────────────────────────

export type DemoKey = 'bi' | 'tco' | 'matching' | 'wind' | 'forecast' | 'trajectory' | 'math'
export type Kind = 'Data & BI' | 'Machine learning' | 'Stratégie' | 'Produit'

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
  /** Logo dans public/logos (voir src/data/tools.ts) */
  org?: OrgKey
  sector: string
  kind: Kind
  /** Qualité mise en avant pour un recruteur */
  quality: string
  /** Le problème posé */
  context: string
  /** Ce que j'ai fait, étape par étape */
  approach: string[]
  /** Ce que ça a changé */
  result: string
  metrics: { value: string; label: string }[]
  tools: ToolKey[]
  demo: DemoKey
  /** Ce qu'il faut essayer dans la démo */
  demoNote: string
  featured?: boolean
}

export const projects: Project[] = [
  {
    slug: 'edf-maintenance-cnpe',
    client: 'EDF',
    org: 'edf',
    title: 'Piloter la maintenance des centrales nucléaires',
    short: 'Maintenance des CNPE',
    tagline: 'Un tableau de bord décisionnel bâti avec le terrain, pour arbitrer la maintenance du parc nucléaire.',
    year: '2025 · 2026',
    role: 'Data Scientist, direction des opérations',
    sector: 'Production nucléaire',
    kind: 'Data & BI',
    quality: 'Visualisation BI',
    context:
      "La direction des opérations disposait de beaucoup de données sur la maintenance des centres nucléaires de production d'électricité, mais pas d'une lecture commune. Chaque site suivait ses propres indicateurs, avec ses propres définitions : impossible de comparer, donc difficile d'arbitrer.",
    approach: [
      'Ateliers avec les opérateurs de terrain pour définir plus de 50 indicateurs métiers, avec une définition écrite et partagée pour chacun',
      'Traitement et contrôle qualité de bases volumineuses à fort enjeu de sûreté (doublons, ruptures de série, valeurs aberrantes)',
      'Modèle de données en étoile et tableau de bord sous Power BI',
      "Lecture en trois niveaux : direction, site, équipe d'intervention",
    ],
    result:
      "Un référentiel d'indicateurs unique, reconnu par le terrain, et un tableau de bord utilisé dans les revues de performance de la direction. Les arbitrages se font sur les mêmes chiffres, du site au siège.",
    metrics: [
      { value: '50+', label: 'indicateurs définis avec le terrain' },
      { value: '3', label: 'niveaux de lecture' },
      { value: '1', label: 'référentiel commun' },
    ],
    tools: ['powerbi', 'sql', 'python', 'pandas', 'excel'],
    demo: 'bi',
    demoNote: 'Changez d’indicateur, cliquez sur un site dans le classement : tendance, rang et évolution se recalculent.',
    featured: true,
  },
  {
    slug: 'enedis-veille-mobilite',
    client: 'Enedis',
    org: 'enedis',
    title: 'Électrifier une flotte de véhicules à 100\u00a0%',
    short: 'Électrification de la flotte',
    tagline: 'Objectiver chaque remplacement de véhicule par le coût total de possession, et répartir 75\u00a0M€ par an.',
    year: '2025 · 2026',
    role: 'Data Scientist, direction stratégique',
    sector: 'Réseau de distribution',
    kind: 'Stratégie',
    quality: 'Modélisation économique',
    context:
      "Objectif : 100\u00a0% de véhicules électriques à horizon 2030, sur une flotte très hétérogène (utilitaires, véhicules d'intervention, véhicules légers). La question n'était pas « faut-il électrifier » mais « quel véhicule, où, quand, et avec quel budget ».",
    approach: [
      'Veille continue sur la mobilité électrique : marché, autonomie réelle, recharge, prix',
      'Calcul du coût total de possession sur 10 ans, véhicule par véhicule',
      "Analyses prédictives de l'usage réel pour repérer les véhicules électrifiables sans gêner l'activité",
      'Répartition territoriale du budget annuel et jalons de la trajectoire bas-carbone',
    ],
    result:
      "Une trajectoire d'électrification chiffrée année par année, une règle de priorisation partagée par les régions et un budget de 75\u00a0M€ par an réparti sur des critères explicites.",
    metrics: [
      { value: '75\u00a0M€', label: 'de budget annuel réparti' },
      { value: '100\u00a0%', label: 'de véhicules électriques visés en 2030' },
      { value: '10 ans', label: 'de TCO par véhicule' },
    ],
    tools: ['python', 'pandas', 'sklearn', 'excel', 'powerbi'],
    demo: 'tco',
    demoNote: 'Déplacez les curseurs de kilométrage et de prix : le point de bascule entre thermique et électrique se déplace en direct.',
    featured: true,
  },
  {
    slug: 'onee-rapprochement-inventaire',
    client: 'ONEE',
    org: 'onee',
    title: "Réconcilier l'inventaire physique et comptable par l'IA",
    short: 'Rapprochement d’inventaire',
    tagline: 'Deux registres, les mêmes actifs, des libellés différents : un outil de rapprochement qui a assaini plus de 100\u00a0M€.',
    year: '2023 · 2024',
    role: 'Conseiller, direction financière',
    sector: "Opérateur national d'électricité",
    kind: 'Machine learning',
    quality: 'Traitement de données',
    context:
      "L'inventaire technique et le registre comptable décrivaient les mêmes équipements avec des libellés, des abréviations et des unités différents. Des encours anciens s'accumulaient faute de pouvoir relier les lignes entre elles.",
    approach: [
      'Normalisation des libellés : casse, accents, abréviations métier, unités',
      'Score de similarité textuelle combiné à des règles de cohérence sur les montants et les dates',
      'File de validation pour les cas ambigus, avec la décision humaine en dernier ressort',
      "Plan d'investissement résilient aux aléas climatiques, construit sur le patrimoine fiabilisé",
    ],
    result:
      "Un patrimoine fiabilisé et plus de 100\u00a0M€ d'encours anciens résorbés. L'outil a été transmis à la direction financière avec son mode opératoire.",
    metrics: [
      { value: '100\u00a0M€+', label: "d'encours anciens résorbés" },
      { value: '2', label: 'référentiels réconciliés' },
      { value: '1', label: "plan d'investissement" },
    ],
    tools: ['python', 'pandas', 'sklearn', 'sql', 'excel'],
    demo: 'matching',
    demoNote: 'Réglez le seuil de similarité : précision, rappel et montant rapproché se recalculent sur les deux registres.',
    featured: true,
  },
  {
    slug: 'edf-ps-prediction-eolien',
    client: 'EDF Power Solutions',
    org: 'edfps',
    title: 'Prédire la production des parcs éoliens',
    short: 'Prédiction éolienne',
    tagline: 'Un modèle de machine learning qui transforme la météo en mégawattheures.',
    year: '2021 · 2022',
    role: 'Data Scientist R&D',
    sector: 'Énergies renouvelables',
    kind: 'Machine learning',
    quality: 'Machine Learning',
    context:
      "La production d'un parc éolien dépend du vent, et le vent se prévoit mal. Les équipes d'exploitation avaient besoin d'une estimation fiable de la production à venir, parc par parc.",
    approach: [
      'Collecte automatisée des données météo par API',
      'Préparation et contrôle des séries en SQL',
      'Comparaison de plusieurs familles de modèles, validées sur des données jamais vues',
      'Restitution des KPI sous Tableau, mode opératoire et passation aux équipes',
    ],
    result:
      "Un modèle prospectif en production, documenté et repris par les équipes R&D, avec un tableau de suivi de l'erreur de prévision.",
    metrics: [
      { value: 'API', label: 'météo branchée en continu' },
      { value: '3', label: 'familles de modèles comparées' },
      { value: '1', label: 'passation aux équipes' },
    ],
    tools: ['python', 'sklearn', 'numpy', 'sql', 'api', 'tableau'],
    demo: 'wind',
    demoNote: "Changez de modèle et de nombre de voisins : la courbe s'ajuste, l'erreur sur les données de test se met à jour.",
    featured: true,
  },
  {
    slug: 'cre-dgec-monte-carlo-irve',
    client: 'CRE & DGEC',
    org: 'cre',
    title: 'Simuler le besoin en bornes de recharge à 2030',
    short: 'Monte Carlo des IRVE',
    tagline: "400 futurs possibles pour dimensionner un plan, avec son incertitude affichée.",
    year: '2022 · 2023',
    role: 'Analyste, domaine opérations',
    sector: "Régulation de l'énergie",
    kind: 'Machine learning',
    quality: 'Statistiques',
    context:
      "Combien de points de recharge faudra-t-il en 2030, et pour quelle consommation d'électricité ? Une prévision unique aurait donné une fausse certitude : il fallait des scénarios et leur dispersion.",
    approach: [
      "Simulations Monte Carlo du déploiement des infrastructures de recharge (IRVE)",
      "Prévision de la consommation d'électricité à horizon 2030 par machine learning",
      'Modélisation économétrique des activités régionales (200\u00a0M€, 800 agents)',
      'Dimensionnement du plan à moyen terme à partir des intervalles P10 · P90',
    ],
    result:
      "Des scénarios chiffrés avec leur incertitude, qui ont servi à dimensionner le plan à moyen terme et à fixer des points de revoyure plutôt qu'une cible figée.",
    metrics: [
      { value: '200\u00a0M€', label: "d'activités modélisées" },
      { value: '800', label: 'agents concernés' },
      { value: 'P10 · P90', label: "d'intervalle de décision" },
    ],
    tools: ['python', 'numpy', 'scipy', 'sklearn', 'excel'],
    demo: 'forecast',
    demoNote: "Modifiez les hypothèses : 400 simulations redessinent le besoin médian et l'éventail P10 · P90.",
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
    quality: 'Synthèse stratégique',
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
    quality: 'Sens du produit',
    context:
      "Faire aimer les maths sans exercices : estimer une pente, trouver le nombre premier, viser un angle, le tout en quelques secondes, avec une anecdote sur votre score à la fin.",
    approach: [
      'Boucle de jeu immédiate, sans écran de configuration',
      'Huit micro-jeux, une vitesse qui augmente à chaque manche',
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
  },
]

export const getProject = (slug?: string) => projects.find((p) => p.slug === slug)
export const KINDS: Kind[] = ['Data & BI', 'Machine learning', 'Stratégie', 'Produit']
