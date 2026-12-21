import type { OrgKey, ToolKey } from './tools'
import type { IconName } from '../components/Icon'

// ────────────────────────────────────────────────────────────────
//  AJOUTER UN PROJET
//  Dupliquez un bloc et changez les valeurs. `demo` désigne la démo
//  interactive (voir src/demos/index.tsx).
//  Règle : aucune donnée client n'est publiée. Les démos utilisent des
//  données publiques (sources citées) ou fictives (signalées comme telles).
// ────────────────────────────────────────────────────────────────

export type DemoKey = 'cnpe' | 'fleet' | 'matching' | 'wind' | 'parking' | 'trajectory' | 'math' | 'qdd' | 'tests' | 'regression' | 'sampling'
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
    skills: [['team', 'Ateliers avec le terrain'], ['target', 'Référentiel d’indicateurs'], ['broom', 'Nettoyage de données'], ['bars', 'Datavisualisation']],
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
    skills: [['flask', 'Recherche appliquée'], ['scatter', 'Statistiques d’usage'], ['calc', 'Coût total de possession'], ['car', 'Électrification de flottes']],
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
    demoNote: "Dix expérimentations publiques de mobilité électrique, à travers le monde. Glissez à droite si vous pensez que ça a marché, à gauche sinon. À la fin : ce qui a vraiment marché, ce qui a coincé, et pourquoi passer à l’électrique.",
    data: {
      nature: 'publiques',
      note: "Les dix expériences et les chiffres clés viennent tous d'articles, d'études et de sites officiels publiés, cités sous chaque carte. Aucune donnée de mission.",
      sources: [
        { label: 'About Amazon, fourgons électriques Rivian', url: 'https://www.aboutamazon.com/news/transportation/everything-you-need-to-know-about-amazons-electric-delivery-vans-from-rivian' },
        { label: 'Banque des Territoires, fin d’Autolib’', url: 'https://www.banquedesterritoires.fr/fin-de-partie-pour-le-service-dautopartage-autolib-en-region-parisienne' },
        { label: 'WRI, bus électriques de Shenzhen', url: 'https://www.wri.org/insights/how-did-shenzhen-china-build-worlds-largest-electric-bus-fleet' },
        { label: 'Yale e360, échec de Better Place', url: 'https://e360.yale.edu/features/gunther_why_israel_electric_car_startup_better_place_failed' },
        { label: 'La Poste, politique RSE', url: 'https://www.laposte.fr/entreprise-collectivites/map-rse' },
        { label: 'Automobile Propre, Hype abandonne l’hydrogène', url: 'https://www.automobile-propre.com/articles/pourquoi-hype-abandonne-definitivement-lhydrogene-pour-les-taxis-franciliens/' },
        { label: 'Zapmap, essai Electric Nation', url: 'https://www.zapmap.com/news/electric-nation-finds-smart-home-ev-charging-is-key-to-infrastructure-savings' },
        { label: 'TechCrunch, faillite d’Arrival', url: 'https://techcrunch.com/2024/02/05/arrival-uk-administration-sale-assets' },
        { label: 'AFP, retour des bus électriques RATP', url: 'https://www.connaissancedesenergies.org/afp/ratp-retour-des-bus-electriques-bollore-qui-avaient-ete-retires-apres-deux-incendies-240415' },
        { label: 'info.gouv.fr, leasing social', url: 'https://www.info.gouv.fr/actualite/fin-du-dispositif-de-location-a-100-euros-par-mois-pour-les-voitures-electriques' },
        { label: 'Que Choisir, avis ADEME sur le cycle de vie', url: 'https://www.quechoisir.org/actualite-voitures-electriques-sont-elles-vraiment-ecologiques-n103891/' },
        { label: 'Selectra, coût de recharge aux 100 km', url: 'https://selectra.info/energie/actualites/marche/voiture-electrique-recharge-3-fois-moins-gazole' },
        { label: 'Automobile Propre, Arval TCO Scope 2026', url: 'https://www.automobile-propre.com/articles/arval-tco-scope-2026-couts-vehicules-electriques-vs-thermiques/' },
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
    skills: [['camera', 'Reconnaissance d’images'], ['link', 'Rapprochement flou'], ['scales', 'Score multicritère'], ['team', 'Entretiens métier']],
    context:
      "L'Office national de l'électricité et de l'eau potable gère des actifs sur tout le Maroc : production, transport, distribution, foncier. L'inventaire physique et le registre des immobilisations dans SAP avaient divergé au fil des années : libellés abrégés, centres de coût réorganisés, pièces regroupées ou éclatées. Plus de 100\u00a0M€ d'encours anciens ne pouvaient être ni confirmés ni sortis du bilan.",
    approach: [
      'Inventaire physique par **identification IA** : chaque équipement est pris en photo, l’IA reconnaît l’objet et le rattache à l’article correspondant du **catalogue existant**',
      'Repérage des **pièces de rechange** sur chaque équipement inventorié, pour pouvoir les recommander au besoin',
      'Collecte des **métadonnées** de chaque objet inventorié : localisation, coût, centre de coût, libellé',
      'Entretiens avec les référents de tout le périmètre (villes, production, transport, distribution, foncier) et normalisation des libellés et des acronymes métier (TR → transformateur, PS → poste source, DJ → disjoncteur…)',
      '**Rapprochement multicritère par IA** avec l’inventaire comptable dans **SAP** : similarité floue du libellé, localisation, centre de coût, cohérence de la valeur, taille',
      'Traitement des cas sans correspondance (pièces trop petites pour être immobilisées seules, immobilisations sans pièce physique, regroupements) et **validation humaine** des cas ambigus, priorisée par montant',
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
    skills: [['line', 'Séries temporelles'], ['wind', 'Données météo par API'], ['brain', 'Sélection de modèles'], ['bars', 'Restitution Tableau']],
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
    skills: [['dice', 'Simulation Monte Carlo'], ['fx', 'Lois de probabilité'], ['gauge', 'Analyse de sensibilité'], ['brain', 'Prévision par ML']],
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
    demoNote: "Six éléments du chantier, de la borne aux études. Pour chacun, choisissez parmi trois lois celle qui décrit le mieux la variation de son coût, puis lancez 5 000 chantiers au hasard et comparez votre budget à celui de l’expert.",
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
    skills: [['leaf', 'Bilan carbone'], ['recycle', 'Analyse de cycle de vie'], ['search', 'Benchmark RSE'], ['doc', 'Spécification produit']],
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
    demoNote: "Cinq questions sur votre quotidien (déplacements, avion, assiette, chauffage, achats) et un compteur qui monte à chaque réponse. À la fin : votre bilan par poste, comparé à la moyenne française et à l’objectif de 2 tonnes, et vos trois plus gros leviers. La méthode complète de l’outil (bilan sur les trois scopes, analyse de cycle de vie, trajectoire 1,5 °C) est détaillée plus bas.",
    data: {
      nature: 'publiques',
      note: "Aucune donnée de France Travail. Le quiz reprend des ordres de grandeur publics, arrondis et simplifiés : un calculateur complet pose une centaine de questions.",
      sources: [
        { label: 'ADEME, Impact CO2 (repas, transports)', url: 'https://impactco2.fr' },
        { label: 'ADEME, Nos Gestes Climat', url: 'https://nosgestesclimat.fr' },
        { label: 'Carbone 4, MyCO2 : empreinte moyenne et méthode', url: 'https://www.carbone4.com/en/press-releases/communicate-myco2-average-footprint-trends-methodology' },
        { label: 'Carbone 4, Faire sa part ?', url: 'https://carbone4.com/en/publications/publication-doing-your-fair-share' },
        { label: 'ADEME, Base Empreinte', url: 'https://base-empreinte.ademe.fr' },
        { label: 'Science Based Targets initiative', url: 'https://sciencebasedtargets.org' },
      ],
    },
  },
  {
    slug: 'sncf-reseau-qualite-donnees',
    client: 'SNCF Réseau',
    org: 'sncf',
    title: 'Fiabiliser 1 600 projets avant de les classer',
    short: 'Qualité des données, 1 600 projets',
    tagline: 'Cinq outils sources, une seule base de projets de rénovation des voies : la mise en qualité qui précède la hiérarchisation par la valeur.',
    year: '2022 · 2023',
    role: 'Consolidation des données et méthode de notation',
    sector: 'Ferroviaire',
    kind: 'Data & BI',
    skill: 'Qualité des données',
    jobs: 'Directions financières, patrimoine, data management',
    skills: [['shield', 'Qualité des données'], ['scales', 'Notation multicritère'], ['layers', 'Scénarios de pondération'], ['doc', 'Mode opératoire']],
    context:
      "Avant de créer le SI « Système de Hiérarchisation par la Valeur », qui classe les futurs travaux d’investissement, SNCF Réseau voulait éprouver les règles à automatiser. Chaque projet de rénovation des voies devait être noté sur cinq critères : sollicitation par le service, état de la voie, coût de rénovation, impact carbone et sécurité des installations. Pour un même projet, les informations étaient réparties dans cinq outils.",
    approach: [
      'Adaptation de la source de référence : la banque travaux des pilotes du programme voie',
      'Collecte, projet par projet, des données de cinq outils sources',
      'Notation de 1 600 projets, dont 1 000 régénérations de voie, sur les cinq critères',
      'Calcul des émissions évitées par report modal et des coûts de rénovation',
      'Fichier de scénarios pour challenger les pondérations de la pré-étude, jusqu’à la cotation validée par le métier',
      'Mode opératoire de notation, avec les hypothèses à appliquer quand une donnée manque, qui sert d’expression de besoin pour le SI',
    ],
    result:
      "La cotation validée a permis la première allocation automatique du budget annuel de 3,2\u00a0Md€, et le mode opératoire est devenu l’expression de besoin du futur SI. La démo déroule un protocole complet de mise en qualité sur une base fictive du même genre.",
    metrics: [
      { value: '1 600', label: 'projets notés sur 5 critères' },
      { value: '5', label: 'outils sources consolidés' },
      { value: '3', label: 'scénarios de pondération testés' },
    ],
    tools: ['excel'],
    demo: 'qdd',
    demoNote: "Huit projets fictifs venus de cinq outils, avec doublons, formats mélangés et cases vides. Quatre gestes, dans l’ordre : dédoublonner, normaliser, compléter avec une règle écrite, puis noter et classer. La jauge de qualité monte à chaque étape.",
    data: {
      nature: 'fictives',
      note: "Aucune donnée de SNCF Réseau. La base est générée dans votre navigateur, avec des erreurs placées exprès : doublons, valeurs impossibles, cellules vides, coûts saisis en euros. Noms d’outils et ordres de grandeur inventés.",
      sources: [
        { label: 'H. Wickham, Tidy Data, Journal of Statistical Software (2014)', url: 'https://www.jstatsoft.org/article/view/v059i10' },
        { label: 'S. van Buuren, Flexible Imputation of Missing Data', url: 'https://stefvanbuuren.name/fimd/' },
      ],
    },
  },
  {
    slug: 'arkema-procedes-recyclage',
    client: 'Arkema',
    org: 'arkema',
    title: 'Comparer des procédés de recyclage, preuves à l’appui',
    short: 'Tests statistiques, recyclage',
    tagline: 'Analyse statistique des procédés de recyclage des plastiques et contrôle de rentabilité des projets d’usines par simulation de Monte Carlo.',
    year: '2020 · 2021',
    role: 'Stage : analyse statistique et outil de rentabilité, en binôme',
    sector: 'Chimie, recyclage',
    kind: 'Data & BI',
    skill: 'Tests statistiques',
    jobs: 'Directions industrielles, R&D, investissements',
    skills: [['fx', 'Tests statistiques'], ['euro', 'VAN, TRI, VaR'], ['dice', 'Monte Carlo'], ['target', 'Aide à la décision']],
    context:
      "Arkema voulait un premier contrôle, rapide et chiffré, de la rentabilité des projets d’usines de recyclage. L’outil s’appuie sur une base mondiale d’usines existantes et sur l’analyse statistique des procédés de recyclage des plastiques.",
    approach: [
      'Analyse statistique des procédés de recyclage des plastiques',
      'Exploitation d’une base mondiale d’usines de recyclage',
      'Évaluation économique du risque d’un projet : VAN, TRI et Value at Risk',
      'Système d’aide à la décision par simulation de Monte Carlo',
    ],
    result:
      "L’outil sert aujourd’hui à l’entreprise de premier contrôle de rentabilité de ses projets d’investissement. La démo montre la partie statistique : décider, données à l’appui, qu’un procédé fait mieux qu’un autre, et savoir quand on ne peut pas conclure.",
    metrics: [
      { value: '3', label: 'mesures du risque : VAN, TRI, VaR' },
      { value: '12', label: 'mois de stage, en binôme' },
      { value: '1', label: 'outil adopté pour filtrer les investissements' },
    ],
    tools: ['excel'],
    demo: 'tests',
    demoNote: "Quatre cas, deux procédés, des rendements mesurés lot par lot. À vous de dire si B est vraiment meilleur ou si l’écart peut venir du hasard. Le test statistique tranche ensuite, en clair : moyenne, marge d’erreur, et probabilité que le hasard suffise.",
    data: {
      nature: 'fictives',
      note: "Aucune donnée d’Arkema. Rendements simulés dans votre navigateur, sur des familles de procédés génériques.",
      sources: [
        { label: 'NIST/SEMATECH, e-Handbook of Statistical Methods', url: 'https://www.itl.nist.gov/div898/handbook/' },
        { label: 'OpenIntro Statistics (manuel libre)', url: 'https://www.openintro.org/book/os/' },
      ],
    },
  },
  {
    slug: 'eau-grand-lyon-secheresse',
    client: 'Eau Publique du Grand Lyon',
    org: 'eaulyon',
    title: 'Tarifer l’eau quand les étés s’assèchent',
    short: 'Eau : SI usagers et tarification',
    tagline: 'Passage de l’eau en service public, consultation du SI usagers et tarification ajustée au risque de sécheresse.',
    year: '2023',
    role: 'Assistance à maîtrise d’ouvrage',
    sector: 'Eau',
    kind: 'Stratégie',
    skill: 'Régression et diagnostics',
    jobs: 'Régies et syndicats d’eau, collectivités, directions financières',
    skills: [['doc', 'Cahier des charges'], ['scales', 'Analyse multicritère des offres'], ['team', 'Ateliers de notation'], ['euro', 'Tarification']],
    context:
      "La gestion de l’eau de la Métropole de Lyon est passée en service public. Il fallait choisir l’outil qui structurerait le SI usagers, et revoir une tarification exposée aux sécheresses.",
    approach: [
      'Accompagnement de la transition vers le service public',
      'Ajustement de la tarification de l’eau aux risques de sécheresse',
      'Rédaction du cahier des charges et du DCE de la consultation du SI usagers',
      'Analyse des offres, animation des entretiens et des ateliers de notation',
      'Rédaction du rapport pour la commission d’appel d’offres',
    ],
    result:
      "La consultation a été conduite du cahier des charges au rapport pour la commission d’appel d’offres. La démo reprend la question tarifaire : modéliser la consommation selon la météo et le prix, et vérifier que le modèle tient ses hypothèses avant d’en tirer un tarif.",
    metrics: [
      { value: '3', label: 'mois de mission' },
      { value: '1', label: 'consultation, du cahier des charges à la CAO' },
      { value: '2', label: 'chantiers : SI usagers et tarification' },
    ],
    tools: ['excel'],
    demo: 'regression',
    demoNote: "Trois offres fictives pour un logiciel de gestion des abonnés, quatre critères. Réglez l’importance de chacun : le podium se recompose en direct. C’est le cœur d’une analyse des offres, et la raison pour laquelle les pondérations se fixent avant de les ouvrir.",
    data: {
      nature: 'fictives',
      note: "Aucune donnée d’Eau Publique du Grand Lyon. 312 semaines simulées à partir d’un modèle caché, avec ses pièges : seuil de chaleur, sécheresse cumulée, erreurs autocorrélées.",
      sources: [
        { label: 'Penn State, STAT 501 Regression Methods', url: 'https://online.stat.psu.edu/stat501/' },
      ],
    },
  },
  {
    slug: 'aeroport-reunion-connectivite',
    client: 'Aéroport de La Réunion Roland Garros',
    org: 'aeroport',
    title: 'Quelles villes relier à La Réunion ?',
    short: 'Connectivité aérienne',
    tagline: 'Analyse de données de vols et indicateurs de connectivité pour repérer de nouvelles destinations et raccourcir les trajets avec escale.',
    year: '2023',
    role: 'Data scientist, direction stratégique',
    sector: 'Transport aérien',
    kind: 'Data & BI',
    skill: 'Analyse exploratoire',
    jobs: 'Aéroports, compagnies, collectivités, tourisme',
    skills: [['plane', 'Données de vols'], ['link', 'Théorie des graphes'], ['timer', 'Optimisation des escales'], ['gauge', 'Indicateurs de connectivité']],
    context:
      "L’aéroport voulait augmenter le nombre de passagers en améliorant sa connectivité : quelles destinations ouvrir, et comment raccourcir les trajets qui passent par une escale ?",
    approach: [
      'Analyse de données de vols en Python',
      'Macro Excel et Python qui calcule des indicateurs stratégiques de connectivité aéroportuaire',
      'Optimisation des temps de vol sur les trajets avec escale, en visant des correspondances courtes',
      'Évaluation du potentiel de villes candidates, Varsovie par exemple',
      'Tableau de bord dynamique de connectivité',
    ],
    result:
      "De nouvelles liaisons à fort potentiel ont été identifiées, et les trajets à escale optimisés gagnent jusqu’à 15\u00a0% de temps de vol. La démo revient aux fondamentaux de l’analyse : types de variables, quartiles, et ce qu’un échantillon dit vraiment d’une population.",
    metrics: [
      { value: '15 %', label: 'de temps de vol en moins sur des trajets à escale' },
      { value: '5', label: 'mois de mission' },
      { value: '1', label: 'tableau de bord de connectivité' },
    ],
    tools: ['python', 'pandas', 'excel'],
    demo: 'sampling',
    demoNote: "Trois destinations au départ de La Réunion. Choisissez l’escale qui vous paraît la plus rapide, puis regardez l’algorithme de Dijkstra explorer le réseau aéroport par aéroport et trouver le trajet optimal, temps de correspondance compris. C’est le principe de l’optimisation des escales menée sur le projet, appliqué à un réseau simplifié.",
    data: {
      nature: 'fictives',
      note: "Aucune donnée de l’aéroport. 2 400 itinéraires avec escale simulés : hubs réels, compagnies anonymes, temps inventés.",
      sources: [
        { label: 'OpenIntro Statistics (manuel libre)', url: 'https://www.openintro.org/book/os/' },
      ],
    },
  },
  {
    slug: 'mathware',
    client: 'Projet personnel',
    title: 'Mad Maths, des maths en quelques secondes',
    short: 'Mad Maths',
    tagline: 'Quinze mini-jeux de maths de quelques secondes, enchaînés de plus en plus vite, et un boss tous les douze.',
    year: '2025 · 2026',
    role: 'Game design et développement',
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

export const getProject = (slug?: string) => projects.find((p) => p.slug === slug)
export const KINDS: Kind[] = ['Data & BI', 'Machine learning', 'Stratégie', 'Produit']
