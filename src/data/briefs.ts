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
  'data-visualisation-nucleaire': {
    problem: 'Beaucoup de sites, beaucoup de chiffres : pour piloter, il faut **un langage commun** et des **visuels clairs**.',
    steps: ['Ateliers avec le terrain : qui décide quoi, avec quel chiffre', 'Des indicateurs définis une bonne fois : formule, source, propriétaire', 'Des graphiques refaits : un message, une couleur utile'],
    outcome: 'Des **tableaux de bord lus en quelques secondes**, de l’équipe **à la direction**.',
    tryIt: 'Choisissez une leçon, puis comparez le graphique d’origine et sa version retravaillée.',
  },
  'electrification-flotte': {
    problem: 'Passer une **flotte de véhicules** à l’électrique sans qu’**une seule intervention** soit retardée.',
    steps: ['Retours d’expérience : généraliser, adapter ou abandonner', 'Statistiques sur les usages des véhicules', 'Coût total de possession'],
    outcome: 'Des **choix testés** avant d’être généralisés, et une **trajectoire lisible** pour décider.',
    tryIt: 'Cinq expériences réelles : glissez à droite si ça a marché, à gauche sinon.',
  },
  'rapprochement-inventaire-ia': {
    problem: 'L’**inventaire physique** et le **registre comptable** finissent toujours par **diverger**.',
    steps: ['Une **photo**, l’IA identifie l’objet et le rattache au catalogue', 'Métadonnées collectées : localisation, coût, libellé', 'Rapprochement **multicritère** avec l’inventaire **comptable**'],
    outcome: 'Un inventaire et des comptes **qui concordent**, et un **outil réutilisable**.',
    tryIt: 'Prenez un objet en photo : l’IA le reconnaît, l’inventorie et retrouve sa ligne comptable.',
  },
  'prediction-eolienne': {
    problem: 'Prévoir le vent **pour demain**, **pour vingt ans** ou **avant un orage** : chaque horizon demande son modèle.',
    steps: ['Données météo ERA5 et prévisions par API, préparées en SQL', 'Un banc d’essai commun pour comparer les modèles', 'Un modèle choisi par question, restitué en images'],
    outcome: 'On sait **quel modèle choisir** selon la question, et **pourquoi** les autres se trompent.',
    tryIt: 'Devinez quel modèle prédit le mieux les points, puis découvrez pourquoi.',
  },
  'cout-borne-recharge': {
    problem: 'Le coût d’une borne dépend de **mille détails** : un chiffrage unique est **presque toujours faux**.',
    steps: ['Une loi de probabilité par poste du chantier', 'Simulation Monte Carlo pour couvrir les cas rares', 'Fourchettes P10, P50, P90 et analyse de sensibilité'],
    outcome: 'Une **fourchette défendable**, qui montre quels postes **coûtent cher** et lesquels sont **imprévisibles**.',
    tryIt: 'Pour chaque élément du chantier, choisissez comment son coût varie, puis simulez 5 000 chantiers.',
  },
  mathware: {
    problem: 'Faire **aimer les maths** sans exercices, en **quelques secondes** par jeu.',
    steps: ['Une consigne, un geste, quelques secondes', 'Quinze mini-jeux enchaînés, de plus en plus vite, puis un boss', 'La solution expliquée après chaque manche'],
    outcome: 'Un jeu qui se prend en main en **trois secondes** et **se rejoue** sans y penser.',
    tryIt: 'Lancez une partie : le jeu s’ouvre en plein écran, un doigt ou la souris suffit.',
  },
}
