import type { OrgKey, ToolKey } from './tools'

// ────────────────────────────────────────────────────────────────
//  AJOUTER UN PROJET
//  Dupliquez un bloc et changez les valeurs. `demo` désigne la démo
//  interactive (voir src/demos/index.tsx).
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
    demoNote: "Chaque centrale porte une leçon de datavisualisation : cliquez un site sur la carte, puis basculez entre la version de départ et la version retravaillée. Dix-huit sites, dix-huit graphiques différents, une même méthode.",
    data: {
      nature: 'mixtes',
      note: "La carte, les caractéristiques des centrales et la production annuelle sont publiques. Tous les chiffres de maintenance des dix-huit leçons sont fictifs : ils reproduisent la forme des problèmes, jamais les valeurs réelles. Les leçons s'inspirent de la méthode Storytelling with Data (C. Nussbaumer Knaflic), reformulée et illustrée par mes soins.",
      sources: [
        { label: 'EDF, le parc nucléaire en exploitation', url: 'https://www.edf.fr/groupe-edf/nos-energies/nucleaire/notre-parc-nucleaire' },
        { label: 'ASNR, autorité de sûreté nucléaire et de radioprotection', url: 'https://www.asnr.fr' },
        { label: 'RTE, éCO2mix production par filière', url: 'https://www.rte-france.com/eco2mix' },
        { label: 'ODRÉ, registre national des installations', url: 'https://odre.opendatasoft.com' },
        { label: 'Storytelling with Data, la méthode et le guide des graphiques', url: 'https://www.storytellingwithdata.com/chart-guide' },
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
      "Enedis électrifie sa flotte d'intervention : des véhicules utilitaires qui roulent chaque jour sur le réseau, en ville, en zone rurale, en astreinte la nuit. L'objectif est connu. La difficulté, c'est d'y arriver sans qu'une seule intervention soit retardée.",
    approach: [
      'Programme de recherche sur trois ans, éligible au crédit d’impôt recherche (CIR)',
      'Analyse de 60+ expérimentations menées sur des sites pilotes : nouveaux véhicules, recharge pilotée, bornes partagées, gestion de l’astreinte. Retour d’expérience formalisé pour chacune : industrialiser, adapter ou abandonner',
      'Études statistiques sur les usages réels des véhicules par les techniciens : kilométrage journalier, temps d’immobilisation, profils de tournée',
      'Échanges avec les plus grandes flottes de véhicules utilitaires de France pour comparer les pratiques',
      'Modèle de coût total de possession (TCO) et clés de répartition du budget entre territoires',
      'Travaux en cours : les poids lourds, où l’autonomie, la puissance de recharge et la masse des batteries changent tout',
    ],
    result:
      "Une trajectoire d'électrification chiffrée année par année, un budget réparti par territoire selon des critères explicites, et un catalogue des solutions éprouvées sur le terrain. La transition avance sans perte d’activité, parce que chaque choix technique a été testé avant d’être généralisé.",
    metrics: [
      { value: '60+', label: 'expérimentations analysées' },
      { value: '48\u00a0%', label: 'de véhicules à faibles émissions exigés par la loi en 2030' },
      { value: '3 ans', label: 'de recherche (CIR)' },
    ],
    tools: ['python', 'pandas', 'sklearn', 'excel', 'powerbi'],
    demo: 'fleet',
    demoNote: "Entrez la taille de votre flotte : le simulateur calcule la taxe annuelle incitative si vous n'électrifiez pas assez vite. Ensuite, parcourez les retours d'expérience publiés par d'autres flottes, chiffres et sources à l'appui.",
    data: {
      nature: 'mixtes',
      note: "Le barème de la taxe et les objectifs sont officiels. Les retours d'expérience viennent tous d'articles et d'enquêtes publiés, cités sous chaque carte. La distribution des kilométrages est simulée. Aucune donnée interne d'Enedis.",
      sources: [
        { label: 'Ministère de la Transition écologique, verdissement du parc', url: 'https://www.ecologie.gouv.fr/politiques-publiques/verdissement-du-parc-automobile' },
        { label: 'CMS, loi de finances 2026 et flottes', url: 'https://cms.law/fr/fra/publication/verdissement-des-flottes-de-vehicules-legers-ce-que-prevoit-la-loi-de-finances-pour-2026' },
        { label: 'Enedis, enquête sur les flottes pionnières (Ayvens)', url: 'https://www.ayvens.com/fr-fr/nous-decouvrir/blog/transition-energetique/flotte-vehicule-electrique-ce-qu-en-pensent-les-entreprises-pionnieres/' },
        { label: 'Avere-France et Mobileo, enquête 2025', url: 'https://www.avere-france.org/wp-content/uploads/2025/06/Enquete-electrification-des-flottes-Mobileo-Avere-France.pdf' },
        { label: 'Programme Advenir (aides à la recharge)', url: 'https://advenir.mobi' },
        { label: 'data.gouv.fr, bornes de recharge (IRVE)', url: 'https://www.data.gouv.fr/fr/datasets/fichier-consolide-des-bornes-de-recharge-pour-vehicules-electriques/' },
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
    demoNote: "Choisissez une photo prise sur le terrain. La démo lit la plaque, cherche l'objet dans un référentiel en ligne, le rapproche des immobilisations SAP critère par critère, puis propose où commander la pièce de remplacement.",
    data: {
      nature: 'fictives',
      note: "Les actifs, libellés, lieux et montants sont inventés pour reproduire la forme du problème. Les photos sont des images libres de Wikimedia Commons, sans lien avec l'ONEE. La fiche de référence est lue en direct sur Wikidata. Aucune donnée de l'ONEE n'est publiée.",
      sources: [
        { label: 'Wikidata, base de connaissances ouverte', url: 'https://www.wikidata.org' },
        { label: 'Wikimedia Commons, photos libres', url: 'https://commons.wikimedia.org' },
        { label: 'ONEE, présentation de l’office', url: 'https://www.one.org.ma' },
        { label: 'RapidFuzz, bibliothèque de rapprochement flou', url: 'https://github.com/rapidfuzz/RapidFuzz' },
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
    tagline: 'Courbe de puissance, production du lendemain, vent dans l’heure, givre, sillage, prix : neuf questions, une vingtaine de modèles, et la preuve du bon choix à chaque fois.',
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
      { value: '9', label: 'cas, une vingtaine de modèles comparés' },
      { value: 'ERA5', label: 'réanalyse horaire depuis 1940' },
    ],
    tools: ['python', 'sklearn', 'numpy', 'sql', 'api', 'tableau'],
    demo: 'wind',
    demoNote: 'Neuf cas de prédiction autour du vent. Pour chacun, le modèle recommandé est mis en avant (★) ; basculez vers les autres (régression linéaire, k voisins, SARIMA, Holt-Winters, forêt aléatoire, XGBoost, réseau de neurones, processus gaussien, et le modèle de fondation Timestral de Mistral AI) pour voir la différence, avec forces, faiblesses et bande d’incertitude. Tous sont entraînés en direct dans votre navigateur.',
    data: {
      nature: 'fictives',
      note: "Les neuf jeux de données de la démo sont simulés pour l'illustration (formes physiques réalistes, chiffres fictifs). Les modèles, eux, sont réels : ils sont entraînés et notés dans le navigateur. Timestral-5M (Mistral AI) tourne localement via ONNX.",
      sources: [
        { label: 'Copernicus, réanalyse ERA5', url: 'https://cds.climate.copernicus.eu/datasets/reanalysis-era5-single-levels' },
        { label: 'Global Wind Atlas (DTU)', url: 'https://globalwindatlas.info' },
        { label: 'Mistral AI, Timestral (modèle de fondation pour séries temporelles)', url: 'https://mistral.ai/fr/news/timestral/' },
        { label: 'Timestral-5M en ONNX (mrfakename), licence MIT modifiée', url: 'https://huggingface.co/mrfakename/Timestral-5M-ONNX' },
        { label: 'Open-Meteo, API météo libre', url: 'https://open-meteo.com' },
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
    tagline: "Combien coûte l'équipement d'un parking en bornes ? Chaque poste du chantier a sa loi de probabilité, et des milliers de chantiers simulés donnent la fourchette.",
    year: '2022 · 2023',
    role: 'Analyste, domaine opérations',
    sector: 'Régulation, infrastructures de recharge',
    kind: 'Machine learning',
    skill: 'Simulation et quantification de l’incertitude',
    jobs: 'Gestionnaires de réseau, bailleurs, gestionnaires de parkings, collectivités',
    context:
      "Le coût d'une infrastructure de recharge dépend de mille détails : nombre de places, distance au tableau électrique, longueur de câble, parking intérieur ou extérieur, puissance appelée, besoin de renforcer le raccordement. Un chiffrage unique « au doigt mouillé » est presque toujours faux. La régulation avait besoin d'une fourchette crédible, avec ses bornes basse et haute.",
    approach: [
      "Échanges avec les équipes métier, maquettes de parkings à l'appui : comment se construit vraiment une affaire, poste par poste",
      'Calibration d’une loi de probabilité par poste de coût (borne, génie civil, câble, tableau, raccordement, études) sur un historique d’environ 3 000 affaires réelles',
      "Historique trop mince pour certaines configurations : simulation Monte Carlo pour générer des milliers d'affaires plausibles et étendre le volume de données",
      'Restitution en fourchettes P10, P50, P90 et analyse de sensibilité : quel poste fait varier le total',
      'En parallèle : prévision de consommation à 2030 par machine learning et économétrie des activités régionales (200\u00a0M€, 800 agents)',
    ],
    result:
      "Une méthode de chiffrage qui donne une fourchette défendable et montre où se loge l'incertitude. Les décideurs voient quels postes coûtent cher et lesquels sont imprévisibles.",
    metrics: [
      { value: '3 000', label: 'affaires réelles pour calibrer les lois' },
      { value: '4 000', label: 'simulations par chiffrage' },
      { value: 'P10 · P90', label: 'bornes basse et haute de chaque chiffrage' },
    ],
    tools: ['python', 'numpy', 'scipy', 'sklearn', 'excel'],
    demo: 'parking',
    demoNote: "Cliquez un élément du plan (borne, câble, tranchée, massif béton, tableau…) pour voir la loi de probabilité qui le décrit et pourquoi elle a été choisie. Changez la loi ou ses paramètres, puis lancez la simulation : la distribution du coût total se construit tirage après tirage.",
    data: {
      nature: 'fictives',
      note: "Les fourchettes de prix sont des ordres de grandeur publics du marché français, pas les lois calibrées sur l'historique réel (confidentiel).",
      sources: [
        { label: 'Programme Advenir, barèmes d’aide', url: 'https://advenir.mobi' },
        { label: 'Enedis, recharge en immeuble collectif', url: 'https://www.enedis.fr' },
        { label: 'Avere-France, baromètre de la recharge', url: 'https://www.avere-france.org' },
        { label: 'Consuel, attestation de conformité IRVE', url: 'https://www.consuel.com' },
      ],
    },
    featured: true,
  },
  {
    slug: 'trajectoire-carbone',
    client: 'France Travail',
    org: 'francetravail',
    title: 'Mesurer, puis réduire son empreinte carbone',
    short: 'Bilan carbone et trajectoire',
    tagline: 'Bilan carbone, analyse de cycle de vie et trajectoire de réduction, réunis dans un outil de pilotage qui tourne sans serveur.',
    year: '2026',
    role: 'Conception de l’outil et spécification technique',
    sector: 'Service public de l’emploi',
    kind: 'Produit',
    skill: 'Synthèse stratégique',
    jobs: 'Directions RSE, achats, immobilier, services généraux',
    context:
      "Un bilan carbone dit combien une organisation émet. Il ne dit pas quoi faire ensuite, ni à quel rythme. France Travail voulait un outil pour piloter sa trajectoire bas carbone, avec une contrainte forte : un déploiement statique, sans serveur ni hébergement de données.",
    approach: [
      'Bilan des émissions sur les scopes 1, 2 et 3 à partir des facteurs de la Base Empreinte de l’ADEME',
      'Analyse de cycle de vie des équipements, en commençant par le numérique où la fabrication domine',
      'Leviers de réduction tirés des pratiques observées en notant la démarche RSE de plus de 100 entreprises',
      'Trajectoire comparée au rythme de réduction compatible 1,5 °C de la SBTi',
      'Spécification technique complète pour un déploiement statique : aucune donnée ne quitte le poste',
    ],
    result:
      "Un outil de pilotage qui relie le bilan aux actions : chaque levier affiche les tonnes évitées et la trajectoire se recalcule. La démo reprend la méthode sur une entreprise que vous décrivez vous-même.",
    metrics: [
      { value: '3', label: 'scopes couverts' },
      { value: '100+', label: 'entreprises dont les pratiques ont été comparées' },
      { value: '0', label: 'serveur ni donnée hébergée' },
    ],
    tools: ['react', 'typescript', 'vite', 'excel'],
    demo: 'trajectory',
    demoNote: "Décrivez votre entreprise : le bilan se calcule par poste et par scope. Regardez l'ACV d'un ordinateur portable, puis activez des leviers pour voir si la trajectoire tient le rythme 1,5 °C.",
    data: {
      nature: 'fictives',
      note: "Aucune donnée de France Travail. Les facteurs d'émission sont des ordres de grandeur de l'ADEME. Les hypothèses simplificatrices (surfaces, kilométrages, ratio monétaire des achats) sont affichées sous chaque calcul.",
      sources: [
        { label: 'ADEME, Base Empreinte', url: 'https://base-empreinte.ademe.fr' },
        { label: 'ADEME, Impact CO2', url: 'https://impactco2.fr' },
        { label: 'ADEME, La face cachée du numérique', url: 'https://librairie.ademe.fr' },
        { label: 'Science Based Targets initiative', url: 'https://sciencebasedtargets.org' },
        { label: 'Décret tertiaire et plateforme OPERAT', url: 'https://operat.ademe.fr' },
      ],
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
