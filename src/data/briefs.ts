/**
 * Version courte de chaque projet, lue en quelques secondes.
 * Le texte complet (contexte, démarche, résultat) reste dans projects.ts
 * et s'affiche sur demande sous les cartes.
 */
export type Brief = {
  /** Le problème, en une phrase. **mot** = mot-clé mis en avant. */
  problem: string
  /** Trois étapes clés */
  steps: [string, string, string]
  /** Le résultat, en une phrase */
  outcome: string
  /** Consigne courte de la démo */
  tryIt: string
}

export const briefs: Record<string, Brief> = {
  'edf-maintenance-cnpe': {
    problem: 'Chaque centrale suivait sa maintenance avec **ses propres indicateurs** : impossible de comparer les **18 sites**.',
    steps: ['Ateliers avec les équipes maintenance et pièces de rechange', '50+ indicateurs définis : formule, source, cible, propriétaire', 'Tableau de bord Power BI à trois niveaux de lecture'],
    outcome: 'Un **référentiel commun** et un **tableau de bord** utilisé en revue de performance, **du site au siège**.',
    tryIt: 'Choisissez une centrale sur la carte, puis comparez le graphique d’origine et sa version retravaillée.',
  },
  'enedis-veille-mobilite': {
    problem: 'Électrifier la **flotte d’intervention** sans qu’**une seule intervention** soit retardée.',
    steps: ['60+ expérimentations analysées : industrialiser, adapter ou abandonner', 'Statistiques sur les usages réels des techniciens', 'Coût total de possession et budget réparti par territoire'],
    outcome: 'Une **trajectoire chiffrée** année par année et un **catalogue de solutions** testées sur le terrain.',
    tryIt: 'Entrez la taille de votre flotte pour voir la taxe due, puis parcourez les retours d’expérience.',
  },
  'onee-rapprochement-inventaire': {
    problem: 'L’**inventaire physique** et le **registre SAP** avaient divergé : plus de **100 M€** d’encours impossibles à confirmer.',
    steps: ['Inventaire physique : **photo**, l’IA identifie l’objet et le rattache au catalogue', 'Métadonnées collectées : localisation, coût, centre de coût, libellé', 'Rapprochement **multicritère par IA** avec l’inventaire comptable **SAP**'],
    outcome: 'Plus de **100 M€ d’encours résorbés** et un **outil réutilisable** pour les inventaires suivants.',
    tryIt: 'Prenez un objet en photo : l’IA le reconnaît, l’inventorie et retrouve sa ligne SAP.',
  },
  'edf-ps-prediction-eolien': {
    problem: 'Prévoir le vent **pour demain**, **pour vingt ans** ou **avant un orage** : chaque horizon demande son modèle.',
    steps: ['Données météo ERA5 et prévisions par API, préparées en SQL', 'Un banc d’essai commun pour comparer les modèles', 'Un modèle choisi par question, restitué sous Tableau'],
    outcome: 'Des **prévisions plus fiables**, une **carte de la ressource** en vent et une **alerte** sur les journées à risque.',
    tryIt: 'Choisissez un cas et comparez le modèle recommandé (★) aux autres, entraînés dans votre navigateur.',
  },
  'cre-dgec-monte-carlo-irve': {
    problem: 'Le coût d’une borne dépend de **mille détails** : un chiffrage unique est **presque toujours faux**.',
    steps: ['Une loi de probabilité par poste, calibrée sur 3 000 affaires', 'Simulation Monte Carlo pour couvrir les cas rares', 'Fourchettes P10, P50, P90 et analyse de sensibilité'],
    outcome: 'Une **fourchette défendable**, qui montre quels postes **coûtent cher** et lesquels sont **imprévisibles**.',
    tryIt: 'Choisissez un élément du plan pour voir sa loi de coût, puis lancez la simulation.',
  },
  'trajectoire-carbone': {
    problem: 'Un bilan carbone dit **combien on émet**, sans dire **quoi faire** ensuite ni **à quel rythme**.',
    steps: ['Bilan scopes 1, 2 et 3 avec la Base Empreinte de l’ADEME', 'Leviers tirés des pratiques de 100+ entreprises', 'Trajectoire comparée au rythme 1,5 °C de la SBTi'],
    outcome: 'Un outil qui **relie le bilan aux actions** : chaque levier affiche les **tonnes évitées**.',
    tryIt: 'Décrivez votre entreprise, puis activez des leviers pour tenir le rythme 1,5 °C.',
  },
  'sncf-reseau-qualite-donnees': {
    problem: 'Noter **1 600 projets** de rénovation des voies, avec des données éparpillées dans **cinq outils**.',
    steps: ['Collecte projet par projet dans les cinq outils sources', 'Notation, émissions évitées et coûts de rénovation', 'Scénarios de pondération jusqu’à la cotation validée'],
    outcome: 'La **première allocation automatique** d’un budget annuel de **3,2 Md€**, et le cahier des charges du futur SI.',
    tryIt: 'Déroulez les 9 étapes de mise en qualité sur un fichier de 1 648 lignes.',
  },
  'arkema-procedes-recyclage': {
    problem: 'Contrôler **vite**, **chiffres à l’appui**, la rentabilité d’une **usine de recyclage**.',
    steps: ['Analyse statistique des procédés de recyclage des plastiques', 'Base mondiale d’usines de recyclage existantes', 'VAN, TRI, Value at Risk et simulation de Monte Carlo'],
    outcome: 'L’outil sert aujourd’hui de **premier contrôle de rentabilité** des projets d’investissement.',
    tryIt: 'Réglez l’écart entre procédés et la taille des échantillons : la démo choisit le test et conclut.',
  },
  'eau-grand-lyon-secheresse': {
    problem: 'L’eau passe en **service public** : choisir le **SI usagers** et revoir un tarif exposé aux **sécheresses**.',
    steps: ['Cahier des charges et DCE de la consultation', 'Analyse des offres, entretiens et ateliers de notation', 'Tarification ajustée aux risques de sécheresse'],
    outcome: 'Une consultation conduite **du cahier des charges** jusqu’au **rapport pour la commission** d’appel d’offres.',
    tryIt: 'Ajoutez ou retirez des variables et regardez les diagnostics du modèle réagir.',
  },
  'aeroport-reunion-connectivite': {
    problem: 'Gagner des passagers : **quelles destinations ouvrir**, et comment **raccourcir les escales** ?',
    steps: ['Analyse des données de vols en Python', 'Indicateurs de connectivité et potentiel des villes candidates', 'Correspondances optimisées, tableau de bord dynamique'],
    outcome: 'De **nouvelles liaisons** à fort potentiel, et jusqu’à **15 % de temps de vol gagné** sur les trajets à escale.',
    tryIt: 'Classez les variables, comparez moyenne et médiane, puis tirez des échantillons.',
  },
  mathware: {
    problem: 'Faire **aimer les maths** sans exercices, en **quelques secondes** par jeu.',
    steps: ['Boucle de jeu immédiate, sans configuration', 'Micro-jeux enchaînés, de plus en plus rapides', 'Moteur canvas en JavaScript pur, 23 Ko'],
    outcome: 'Un jeu qui se prend en main en **trois secondes** et **se rejoue** sans y penser.',
    tryIt: 'Lancez une partie : un doigt ou la souris suffit.',
  },
}
