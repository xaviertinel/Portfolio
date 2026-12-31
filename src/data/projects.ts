import mathIcon from '../assets/mathrush/icon.png'
import type { ToolKey } from './tools'
import type { IconName } from '../components/Icon'

// ────────────────────────────────────────────────────────────────
//  AJOUTER UN PROJET
//  Dupliquez un bloc et changez les valeurs. `demo` désigne la démo
//  interactive (voir src/demos/index.tsx).
//  Règle : des démos personnelles, jamais le récit d'une mission. Ni client, ni rôle, ni date.
//  Aucune donnée client n'est publiée. Les démos utilisent des
//  données publiques (sources citées) ou fictives (signalées comme telles).
// ────────────────────────────────────────────────────────────────

export type DemoKey = 'cnpe' | 'fleet' | 'matching' | 'wind' | 'parking' | 'math'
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
  /** Logo propre au projet (un jeu, un produit), à défaut d'organisation. */
  logo?: string
  /** La démo est un jeu : son aperçu prend la place de la fiche, dès le premier écran. */
  play?: boolean
  /** Le rôle de Xavier et ce que le projet montre, en une ou deux phrases. Des faits vérifiés seulement. */
  role?: string
  sector: string
  kind: Kind
  /** Compétence démontrée, en deux ou trois mots */
  skill: string
  /** Métiers concernés */
  jobs: string
  /** Compétences mises en œuvre, avec leur icône (trois ou quatre) */
  skills: [IconName, string][]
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
    slug: 'data-visualisation-nucleaire',
    title: 'Data visualisation UX pour le nucléaire',
    short: 'Data visualisation UX pour le nucléaire',
    tagline: 'Des indicateurs construits avec le terrain, et des graphiques qui disent une seule chose à la fois : celle qui aide à décider.',
    sector: 'Production nucléaire',
    kind: 'Data & BI',
    skill: 'Data visualisation décisionnelle',
    jobs: 'Directions des opérations, de la performance, équipes data',
    skills: [['team', 'Ateliers avec le terrain'], ['target', 'Référentiel d’indicateurs'], ['broom', 'Nettoyage de données'], ['bars', 'Data visualisation']],
    context:
      "Quand une activité est répartie sur de nombreux sites, chacun a sa façon de compter. Pour piloter, il faut un langage commun, puis des visuels que tout le monde lit de la même manière, de l'équipe à la direction.",
    approach: [
      'Ateliers avec les équipes : qui regarde quoi, pour décider quoi, à quelle fréquence',
      'Des indicateurs écrits noir sur blanc : définition, formule, source, propriétaire',
      'Nettoyage et historisation des données',
      "Refonte des visuels selon la méthode Storytelling with Data (C. Nussbaumer Knaflic) : un message par écran, la couleur réservée à ce qui demande une action",
      'Tableau de bord à plusieurs niveaux de lecture, de la direction à l’équipe',
    ],
    result:
      "Un vocabulaire partagé et des tableaux de bord lus en quelques secondes : chacun discute des mêmes chiffres, et le message saute aux yeux au lieu de se cacher dans un nuage de points.",
    metrics: [
      { value: '18', label: 'leçons de data visualisation à essayer' },
      { value: '1', label: 'message par graphique' },
      { value: '3', label: 'niveaux de lecture, de la direction à l’équipe' },
    ],
    tools: ['react', 'typescript'],
    demo: 'cnpe',
    demoNote: "Dix-huit leçons de data visualisation : basculez entre la version de départ et la version retravaillée. Dix-huit graphiques différents, une même méthode. La carte du parc, elle, ne montre que des données publiques.",
    data: {
      nature: 'mixtes',
      note: "La carte et les caractéristiques des centrales sont publiques. Les dix-huit leçons portent sur une entreprise imaginaire : tous leurs chiffres sont fictifs et ne décrivent aucun site réel. Elles s'inspirent de la méthode Storytelling with Data (C. Nussbaumer Knaflic), reformulée et illustrée par mes soins.",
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
    slug: 'electrification-flotte',
    title: 'Électrification de flotte',
    short: 'Électrification de flotte',
    tagline: 'Passer une flotte de véhicules utilitaires à l’électrique : ce qui marche vraiment, et ce qui coince.',
    sector: 'Réseau de distribution, mobilité électrique',
    kind: 'Stratégie',
    skill: 'Veille et modélisation économique',
    jobs: 'Gestionnaires de flottes, directions RSE et achats, transporteurs',
    skills: [['flask', 'Veille et retours d’expérience'], ['scatter', 'Statistiques d’usage'], ['calc', 'Coût total de possession'], ['car', 'Électrification de flottes']],
    context:
      "Des véhicules utilitaires roulent chaque jour, en ville, en zone rurale, parfois la nuit. Passer à l'électrique est un objectif connu. La difficulté, c'est d'y arriver sans retarder une seule intervention.",
    approach: [
      'Veille : retours d’expérience, études publiées, échanges entre flottes',
      'Statistiques d’usage : kilométrage journalier, temps d’immobilisation, profils de tournée',
      'Modèle de coût total de possession (TCO)',
      'Pour chaque solution, une conclusion claire : généraliser, adapter ou abandonner',
    ],
    result:
      "Des choix techniques testés avant d’être généralisés, et une trajectoire lisible pour décider. La transition avance sans perte d’activité.",
    metrics: [
      { value: '9', label: 'sources publiques citées' },
      { value: '48\u00a0%', label: 'de véhicules à faibles émissions en 2030\u00a0: l’objectif fiscal des flottes d’au moins 100 véhicules' },
      { value: '5', label: 'expériences publiques à juger dans la démo' },
    ],
    tools: ['react', 'typescript'],
    demo: 'fleet',
    demoNote: "Cinq expérimentations publiques de mobilité électrique, à travers le monde. Glissez à droite si vous pensez que ça a marché, à gauche sinon. À la fin : ce qui a vraiment marché, ce qui a coincé, et pourquoi passer à l’électrique.",
    data: {
      nature: 'publiques',
      note: "Les cinq expériences et les chiffres clés viennent tous d'articles, d'études et de sites officiels publiés, cités sous chaque carte ou dans cette liste. Aucune donnée de mission.",
      sources: [
        { label: 'About Amazon, fourgons électriques Rivian', url: 'https://www.aboutamazon.com/news/transportation/everything-you-need-to-know-about-amazons-electric-delivery-vans-from-rivian' },
        { label: 'WRI, bus électriques de Shenzhen', url: 'https://www.wri.org/insights/how-did-shenzhen-china-build-worlds-largest-electric-bus-fleet' },
        { label: 'Yale e360, échec de Better Place', url: 'https://e360.yale.edu/features/gunther_why_israel_electric_car_startup_better_place_failed' },
        { label: 'Bevolt (ex Automobile Propre), Hype abandonne l’hydrogène', url: 'https://www.bevolt.com/fr-fr/entreprises/actualites/taxis-et-vtc/275585-pourquoi-hype-abandonne-definitivement-lhydrogene-pour-les-taxis-franciliens/' },
        { label: 'Zapmap, essai Electric Nation', url: 'https://www.zapmap.com/news/electric-nation-finds-smart-home-ev-charging-is-key-to-infrastructure-savings' },
        { label: 'Que Choisir, avis ADEME sur le cycle de vie', url: 'https://www.quechoisir.org/actualite-voitures-electriques-sont-elles-vraiment-ecologiques-n103891/' },
        { label: 'Selectra, coût de recharge aux 100 km', url: 'https://selectra.info/energie/actualites/marche/voiture-electrique-recharge-3-fois-moins-gazole' },
        { label: 'Automobile Propre, Arval TCO Scope 2026', url: 'https://www.automobile-propre.com/articles/arval-tco-scope-2026-couts-vehicules-electriques-vs-thermiques/' },
        { label: 'Légifrance, article L421-132-4\u00a0: objectif de 48\u00a0% en 2030', url: 'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000051214890/2025-03-01' },
      ],
    },
    featured: true,
  },
  {
    slug: 'rapprochement-inventaire-ia',
    title: 'Rapprochement d’inventaire par IA',
    short: 'Rapprochement d’inventaire par IA',
    tagline: "D'un côté ce qui existe sur le terrain, de l'autre ce qui figure dans les comptes : un algorithme de rapprochement flou retrouve les paires.",
    sector: 'Énergie',
    kind: 'Machine learning',
    skill: 'IA appliquée à la qualité des données',
    jobs: 'Directions financières, contrôle de gestion, gestion d’actifs',
    skills: [['camera', 'Reconnaissance d’images'], ['link', 'Rapprochement flou'], ['scales', 'Score multicritère'], ['team', 'Entretiens métier']],
    context:
      "Dans toute entreprise qui possède beaucoup d'équipements, l'inventaire physique et le registre comptable finissent par diverger : libellés abrégés, services réorganisés, pièces regroupées ou séparées. Les réconcilier à la main prend des mois.",
    approach: [
      'Inventaire physique par **identification IA** : chaque équipement est pris en photo, l’IA reconnaît l’objet et le rattache au **catalogue**',
      'Collecte des **métadonnées** de chaque objet : localisation, coût, libellé',
      'Entretiens avec les métiers et normalisation des libellés et des acronymes (TR → transformateur, DJ → disjoncteur…)',
      '**Rapprochement multicritère** avec l’inventaire comptable : similarité floue du libellé, localisation, valeur, taille',
      '**Validation humaine** des cas ambigus, par ordre d’importance',
    ],
    result:
      "Un inventaire et des comptes qui racontent la même histoire, et un outil réutilisable pour les inventaires suivants. Le principe s'applique à toute base comptable qui a divergé du terrain.",
    metrics: [
      { value: '5', label: 'critères de rapprochement' },
      { value: '3', label: 'issues : automatique, à valider, sans paire' },
      { value: '1', label: 'photo pour lancer la recherche' },
    ],
    tools: ['react', 'typescript', 'api'],
    demo: 'matching',
    demoNote: "Choisissez une photo. La démo lit la plaque, cherche l'objet dans un référentiel en ligne, le rapproche des immobilisations critère par critère, puis propose où commander la pièce de remplacement.",
    data: {
      nature: 'fictives',
      note: "L'entreprise, les actifs, les libellés, les lieux et les montants sont inventés. Les photos sont des images libres de Wikimedia Commons, sans lien avec un client. La fiche de référence est lue en direct sur Wikidata.",
      sources: [
        { label: 'Wikidata, base de connaissances ouverte', url: 'https://www.wikidata.org' },
        { label: 'Wikimedia Commons, photos libres', url: 'https://commons.wikimedia.org' },
        { label: 'RapidFuzz, bibliothèque de rapprochement flou', url: 'https://github.com/rapidfuzz/RapidFuzz' },
      ],
    },
    featured: true,
  },
  {
    slug: 'prediction-eolienne',
    title: 'Prédiction éolienne',
    short: 'Prédiction éolienne',
    tagline: 'Courbe de puissance, production du lendemain, vent dans l’heure, givre, sillage, prix : neuf questions, une vingtaine de modèles, et la preuve du bon choix à chaque fois.',
    sector: 'Énergies renouvelables',
    kind: 'Machine learning',
    skill: 'Prévision et sélection de modèles',
    jobs: 'Exploitants éoliens, développeurs de projets',
    skills: [['line', 'Séries temporelles'], ['wind', 'Données météo par API'], ['brain', 'Sélection de modèles'], ['bars', 'Restitution visuelle']],
    context:
      "Un parc éolien vit de prévisions : combien produire demain pour le marché, combien sur vingt ans pour financer le projet, quand arrêter les machines avant un orage. Chaque question a sa propre échelle de temps et son propre coût d'erreur : il n'existe pas un modèle unique qui les sert toutes.",
    approach: [
      'Récupération des réanalyses météo ERA5 (Copernicus) et des prévisions par API, préparation SQL de séries temporelles volumineuses',
      'Un banc d’essai commun : mêmes données, même validation temporelle, mêmes métriques, pour comparer honnêtement les modèles',
      'Choix du modèle selon la question : gradient boosting pour le lendemain, régression de type MCP sur ERA5 pour le long terme, lois des extrêmes pour les rafales, classification à fort rappel pour les jours dangereux',
      'Une restitution visuelle, avec l’explication du bon choix',
    ],
    result:
      "Neuf cas à jouer dans le navigateur. À la fin, on sait quel modèle choisir selon la question posée, et pourquoi les autres se trompent.",
    metrics: [
      { value: 'A+5', label: 'horizon de prédiction' },
      { value: '9', label: 'cas, une vingtaine de modèles comparés' },
      { value: 'ERA5', label: 'réanalyse horaire depuis 1940' },
    ],
    tools: ['react', 'typescript'],
    demo: 'wind',
    demoNote: 'Neuf questions sur le vent. Pour chacune, vous voyez les données, vous essayez un des quatre modèles proposés et sa prévision s’affiche. Validez : vert si c’est le bon modèle, rouge sinon, avec l’explication. Les modèles sont entraînés en direct dans votre navigateur ; le lien en bas ouvre la comparaison complète.',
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
    slug: 'cout-borne-recharge',
    title: 'TCO des bornes par Monte Carlo',
    short: 'TCO des bornes par Monte Carlo',
    tagline: "Combien coûte l'équipement d'un parking en bornes ? Chaque poste du chantier a sa loi de probabilité, et des milliers de chantiers simulés donnent la fourchette.",
    sector: 'Énergie, infrastructures de recharge',
    kind: 'Machine learning',
    skill: 'Simulation et quantification de l’incertitude',
    jobs: 'Gestionnaires de réseau, bailleurs, gestionnaires de parkings, collectivités',
    skills: [['dice', 'Simulation Monte Carlo'], ['fx', 'Lois de probabilité'], ['gauge', 'Analyse de sensibilité'], ['brain', 'Prévision par ML']],
    context:
      "Le coût d'une infrastructure de recharge dépend de mille détails : nombre de places, distance au tableau électrique, longueur de câble, parking intérieur ou extérieur, puissance appelée, besoin de renforcer le raccordement. Un chiffrage unique « au doigt mouillé » est presque toujours faux : il faut une fourchette.",
    approach: [
      "Échanges avec les métiers, maquettes de parkings à l'appui : comment se construit vraiment un chantier, poste par poste",
      'Une loi de probabilité par poste de coût : borne, génie civil, câble, tableau, raccordement, études',
      'Simulation Monte Carlo : des milliers de chantiers plausibles, y compris les cas rares',
      'Restitution en fourchettes P10, P50, P90 et analyse de sensibilité : quel poste fait varier le total',
    ],
    result:
      "Une méthode de chiffrage qui donne une fourchette défendable et montre où se loge l'incertitude. On voit quels postes coûtent cher et lesquels sont imprévisibles.",
    metrics: [
      { value: '6', label: 'postes de coût, une loi pour chacun' },
      { value: '5 000', label: 'chantiers simulés dans la démo' },
      { value: 'P10 · P90', label: 'bornes basse et haute de chaque chiffrage' },
    ],
    tools: ['react', 'typescript'],
    demo: 'parking',
    demoNote: "Six éléments du chantier, de la borne aux études. Pour chacun, choisissez parmi trois lois celle qui décrit le mieux la variation de son coût, puis lancez 5 000 chantiers au hasard et comparez votre budget à celui de l’expert.",
    data: {
      nature: 'fictives',
      note: "Les fourchettes de prix sont des ordres de grandeur publics du marché français. Aucune donnée de mission.",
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
    slug: 'mathware',
    title: 'Math Rush, des maths en quelques secondes',
    short: 'Math Rush',
    tagline: 'Quinze mini-jeux de maths éclair, de plus en plus vite, et un boss tous les douze.',
    logo: mathIcon,
    play: true,
    role: 'Projet personnel. Il montre comment rendre une idée de maths jouable en quelques secondes\u00a0: quinze mini-jeux, 26\u00a0Ko de JavaScript, sans librairie.',
    sector: 'Jeu web',
    kind: 'Produit',
    skill: 'Sens du produit',
    jobs: 'Éducation, produit',
    skills: [['game', 'Game design'], ['code', 'JavaScript et SVG'], ['spark', 'Sens du produit']],
    context:
      "Faire aimer les maths sans exercices : arrêter une droite sur la tendance d'un nuage de points, viser un angle, trouver le nombre premier, le tout avant la fin de la mèche.",
    approach: [
      'Une consigne, un geste, quelques secondes par mini-jeu',
      'Quatre vies, et une vitesse qui augmente toutes les trois manches',
      'Un boss tous les douze mini-jeux : sauter les + pour sommer 1 + 2 + 3 + ⋯ jusqu’à −1/12',
      'La solution expliquée en une phrase après chaque manche',
      'Des plateaux toujours carrés, du téléphone au grand écran',
    ],
    result: 'Un jeu qui se prend en main en trois secondes et se rejoue sans y penser. Sur l’accueil, Euler veille, et un clic sur le fond fait apparaître des nombres célèbres.',
    metrics: [
      { value: '15', label: 'mini-jeux' },
      { value: '26 Ko', label: 'de code compressé, sans librairie' },
      { value: '3 s', label: 'pour comprendre une règle' },
    ],
    tools: ['javascript', 'vite', 'git'],
    demo: 'math',
    demoNote: 'Le vrai jeu : cliquez, il s’ouvre en plein écran. Un doigt, la souris ou la barre espace suffisent.',
    data: { nature: 'fictives', note: 'Un jeu : pas de données.', sources: [] },
  },
]

/** Les projets de la page Projets : Math Rush vit dans la page Fun. */
export const workProjects = projects.filter((p) => p.slug !== 'mathware')

/** Anciennes adresses encore partagées ailleurs. */
const MOVED: Record<string, string> = { 'edf-maintenance-cnpe': 'data-visualisation-nucleaire', 'enedis-veille-mobilite': 'electrification-flotte', 'edf-ps-prediction-eolien': 'prediction-eolienne' }
export const getProject = (slug?: string) => projects.find((p) => p.slug === (MOVED[slug ?? ''] ?? slug))
export const KINDS: Kind[] = ['Data & BI', 'Machine learning', 'Stratégie']
