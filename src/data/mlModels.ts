// ────────────────────────────────────────────────────────────────
//  Catalogue des modèles de prévision : usages, forces, faiblesses.
//  Partagé par la démo éolienne et la ressource « Quel modèle choisir ? ».
//  Rédigé avec mes mots, à partir de ma pratique.
// ────────────────────────────────────────────────────────────────

export type MId =
  | 'naive' | 'snaive' | 'trend' | 'holt' | 'sarima' | 'prophet'
  | 'linear' | 'ridge' | 'poly' | 'sigmoid' | 'knn' | 'tree' | 'forest' | 'xgb' | 'mlp' | 'gp' | 'svr' | 'quantile'
  | 'logit' | 'lstm' | 'patchtst' | 'timestral' | 'evt' | 'iforest'

export type MFam = 'reference' | 'stat' | 'ml' | 'deep' | 'fondation' | 'special'
export const MFAMS: Record<MFam, string> = {
  reference: 'Référence naïve', stat: 'Statistique classique', ml: 'Machine learning', deep: 'Deep learning', fondation: 'Modèle de fondation', special: 'Cas particulier',
}

export type MInfo = {
  id: MId; name: string; short: string; fam: MFam
  /** 1 = très lisible, 3 = boîte noire */
  explain: 1 | 2 | 3
  /** volume de données pour bien marcher */
  data: 'peu' | 'moyen' | 'beaucoup'
  uncertainty: string
  idea: string
  pros: string[]
  cons: string[]
  when: string
  live?: boolean
}

export const MODELS: Record<MId, MInfo> = {
  naive: {
    id: 'naive', name: 'Persistance', short: 'Persistance', fam: 'reference', explain: 1, data: 'peu', live: true,
    uncertainty: 'Par les erreurs passées', idea: 'Demain ressemble à aujourd’hui : la dernière valeur connue est la prévision.',
    pros: ['Imbattable à très court terme sur des séries inertes (vent à 10 minutes).', 'Zéro réglage, sert de référence à tout le reste.'],
    cons: ['Ignore la saisonnalité et les tendances.', 'Se dégrade très vite quand l’horizon s’allonge.'],
    when: 'Toujours, comme point de comparaison : un modèle qui ne bat pas la persistance ne sert à rien.',
  },
  snaive: {
    id: 'snaive', name: 'Naïf saisonnier', short: 'Naïf saison.', fam: 'reference', explain: 1, data: 'peu', live: true,
    uncertainty: 'Par les erreurs passées', idea: 'On reprend la même période du cycle d’avant : la même heure hier, le même mois l’an dernier.',
    pros: ['Excellente référence dès qu’un cycle domine.', 'Capte un motif complexe sans rien ajuster.'],
    cons: ['Recopie aussi le bruit de la période précédente.', 'Aucune tendance.'],
    when: 'Comme point de comparaison, dès qu’il y a un cycle.',
  },
  trend: {
    id: 'trend', name: 'Tendance linéaire', short: 'Tendance', fam: 'stat', explain: 1, data: 'peu', live: true,
    uncertainty: 'Intervalle de régression', idea: 'On trace la droite qui résume le passé, et on la prolonge.',
    pros: ['Lisible par tout le monde.', 'Robuste quand la série dérive lentement (dégradation, croissance).'],
    cons: ['Aucun cycle.', 'Dangereuse à long terme : rien ne monte indéfiniment.'],
    when: 'Quand les choses évoluent lentement et que les données sont rares.',
  },
  holt: {
    id: 'holt', name: 'Holt-Winters (lissage exponentiel)', short: 'Holt-Winters', fam: 'stat', explain: 1, data: 'moyen', live: true,
    uncertainty: 'Formules analytiques ou simulation', idea: 'Il suit le niveau, la tendance et la saison. Le passé récent compte plus que l’ancien.',
    pros: ['Très efficace sur les séries régulières avec saison.', 'Rapide, s’adapte en continu.', 'Souvent dans le peloton de tête des compétitions de prévision.'],
    cons: ['Une seule saisonnalité à la fois.', 'N’utilise pas de variables explicatives (météo, prix).'],
    when: 'Pour des chiffres réguliers, au mois ou à la semaine.',
  },
  sarima: {
    id: 'sarima', name: 'SARIMA', short: 'SARIMA', fam: 'stat', explain: 2, data: 'moyen', live: true,
    uncertainty: 'Intervalles analytiques', idea: 'Il s’appuie sur les dernières valeurs, sur ses propres erreurs et sur la même période du cycle d’avant.',
    pros: ['Cadre statistique solide, intervalles de confiance propres.', 'Bon sur les séries autocorrélées à court terme.', 'Accepte des variables externes (SARIMAX).'],
    cons: ['Réglage (p, d, q) délicat.', 'Linéaire : rate les effets de seuil.', 'Lent sur les longues séries très fines.'],
    when: 'Pour une série stable qui suit un cycle.',
  },
  prophet: {
    id: 'prophet', name: 'Prophet', short: 'Prophet', fam: 'stat', explain: 1, data: 'moyen',
    uncertainty: 'Simulation de la tendance', idea: 'Il additionne une tendance, des saisons et des jours fériés.',
    pros: ['Gère plusieurs cycles (jour, semaine, année) et les jours fériés.', 'Résultats lisibles, composante par composante.'],
    cons: ['Souvent battu par un bon modèle de boosting.', 'Tendance parfois trop sûre d’elle.'],
    when: 'Pour des chiffres quotidiens qui dépendent du calendrier.',
  },
  linear: {
    id: 'linear', name: 'Régression linéaire', short: 'Linéaire', fam: 'stat', explain: 1, data: 'peu', live: true,
    uncertainty: 'Intervalle de prédiction', idea: 'Chaque variable ajoute ou retire un peu au résultat, toujours dans la même proportion.',
    pros: ['Lisible, chaque coefficient se commente.', 'Extrapole proprement hors de la zone d’entraînement.', 'Très peu de données suffisent.'],
    cons: ['Rate les courbes, seuils et interactions.', 'Sensible aux valeurs aberrantes.'],
    when: 'Quand la relation est presque droite et qu’il faut l’expliquer.',
  },
  ridge: {
    id: 'ridge', name: 'Ridge / Lasso', short: 'Ridge, Lasso', fam: 'stat', explain: 1, data: 'peu',
    uncertainty: 'Rééchantillonnage', idea: 'Une régression linéaire qui se méfie des variables trop bavardes. Le Lasso en élimine certaines.',
    pros: ['Stable avec beaucoup de variables corrélées.', 'Le Lasso sélectionne les variables utiles.'],
    cons: ['Toujours linéaire.', 'La pénalité se règle par validation croisée.'],
    when: 'Beaucoup de variables, peu de lignes.',
  },
  poly: {
    id: 'poly', name: 'Régression polynomiale', short: 'Polynôme', fam: 'stat', explain: 2, data: 'peu', live: true,
    uncertainty: 'Intervalle de prédiction', idea: 'Une droite qu’on autorise à se courber.',
    pros: ['Suit des courbes douces avec peu de paramètres.'],
    cons: ['Oscille aux extrémités (effet Runge).', 'Explose dès qu’on sort de la zone connue.'],
    when: 'Pour une courbe douce, sans sortir des valeurs déjà vues.',
  },
  sigmoid: {
    id: 'sigmoid', name: 'Modèle physique (sigmoïde)', short: 'Sigmoïde', fam: 'stat', explain: 1, data: 'peu', live: true,
    uncertainty: 'Résidus', idea: 'On part de la forme donnée par la physique, une courbe en S, et on règle trois nombres.',
    pros: ['Trois paramètres, tous interprétables (puissance max, vent à mi-puissance, pente).', 'Reste plausible hors des données.'],
    cons: ['Faux si la réalité s’écarte de la forme imposée (bridage, givre, sillage).'],
    when: 'Quand vous connaissez déjà la forme : une éolienne, un plafond, une croissance qui ralentit.',
  },
  knn: {
    id: 'knn', name: 'k plus proches voisins', short: 'k voisins', fam: 'ml', explain: 2, data: 'moyen', live: true,
    uncertainty: 'Dispersion des voisins', idea: 'Il cherche les situations passées qui ressemblent le plus à celle d’aujourd’hui, puis fait la moyenne de la suite.',
    pros: ['Aucune hypothèse de forme.', 'La méthode des analogues, chère aux météorologues.'],
    cons: ['Plate dès qu’on sort des situations connues.', 'Lente sur de gros volumes, sensible à l’échelle des variables.'],
    when: 'Quand les mêmes situations reviennent.',
  },
  tree: {
    id: 'tree', name: 'Arbre de décision', short: 'Arbre', fam: 'ml', explain: 1, data: 'moyen', live: true,
    uncertainty: 'Faible, sauf en forêt', idea: 'Une suite de questions, comme « le vent dépasse-t-il 9 m/s ? », jusqu’à la réponse.',
    pros: ['Se lit comme une règle métier.', 'Capte les seuils et les interactions.'],
    cons: ['Prédiction en escalier.', 'Instable : quelques points changent tout l’arbre.', 'N’extrapole pas.'],
    when: 'Pour expliquer une règle à quelqu’un, rarement pour prévoir seul.',
  },
  forest: {
    id: 'forest', name: 'Forêt aléatoire', short: 'Forêt', fam: 'ml', explain: 2, data: 'moyen', live: true,
    uncertainty: 'Dispersion entre arbres, forêts quantiles', idea: 'Des centaines d’arbres de décision votent, et on garde la moyenne.',
    pros: ['Robuste sans presque aucun réglage.', 'Capte les non-linéarités et les interactions.', 'Classe l’importance des variables.'],
    cons: ['N’extrapole pas : plafonne au maximum vu en entraînement.', 'Lourde à embarquer.'],
    when: 'Un bon premier essai sur des données en tableau.',
  },
  xgb: {
    id: 'xgb', name: 'Gradient boosting (XGBoost, LightGBM)', short: 'XGBoost', fam: 'ml', explain: 2, data: 'moyen', live: true,
    uncertainty: 'Régression quantile, conformal', idea: 'De petits arbres de décision à la chaîne : chacun corrige les erreurs du précédent.',
    pros: ['Souvent le meilleur sur données tabulaires.', 'Utilise très bien les variables externes (vent prévu, calendrier).', 'Rapide, mature, explicable avec SHAP.'],
    cons: ['N’extrapole pas, comme tous les arbres.', 'Sur-apprend si on le règle mal.', 'Ne voit pas le temps : il faut lui fabriquer des variables de retard.'],
    when: 'Pour des données en tableau, dès quelques milliers de lignes.',
  },
  mlp: {
    id: 'mlp', name: 'Réseau de neurones (MLP)', short: 'Réseau', fam: 'deep', explain: 3, data: 'beaucoup', live: true,
    uncertainty: 'Ensembles, dropout', idea: 'Des couches de calcul qui apprennent la forme de la relation, même compliquée.',
    pros: ['Approximateur universel : courbes douces, interactions.', 'Passe à l’échelle des très gros volumes.'],
    cons: ['Demande beaucoup de données et de réglages.', 'Boîte noire, résultat qui varie d’un entraînement à l’autre.'],
    when: 'Beaucoup de données et une relation compliquée.',
  },
  gp: {
    id: 'gp', name: 'Processus gaussien', short: 'Proc. gaussien', fam: 'ml', explain: 2, data: 'peu', live: true,
    uncertainty: 'Native : chaque prédiction a son écart type', idea: 'Il prévoit, et il dit où il doute : plus on s’éloigne des points connus, plus la fourchette s’ouvre.',
    pros: ['Incertitude honnête, qui s’élargit là où il manque des données.', 'Excellent avec peu de points.'],
    cons: ['Coût en n³ : impraticable au-delà de quelques milliers de points sans approximation.', 'Le choix du noyau compte.'],
    when: 'Peu de données, et besoin de savoir où le modèle hésite.',
  },
  svr: {
    id: 'svr', name: 'SVR (machines à vecteurs de support)', short: 'SVR', fam: 'ml', explain: 3, data: 'moyen',
    uncertainty: 'Peu naturelle', idea: 'Il trace une courbe et ferme les yeux sur les petites erreurs.',
    pros: ['Robuste aux valeurs aberrantes.', 'Bon sur des jeux moyens et propres.'],
    cons: ['Réglages sensibles (C, epsilon, noyau).', 'Supplanté par le boosting dans la plupart des cas.'],
    when: 'Quelques milliers de lignes, assez propres.',
  },
  quantile: {
    id: 'quantile', name: 'Régression quantile', short: 'Quantile', fam: 'stat', explain: 1, data: 'moyen',
    uncertainty: 'C’est son objet : P10, P50, P90', idea: 'Il ne donne pas la moyenne, mais la valeur qui ne sera dépassée qu’une fois sur dix.',
    pros: ['Donne directement une fourchette.', 'Utile pour un P90 bancable ou un engagement de production.'],
    cons: ['Un modèle par quantile, qui peuvent se croiser.'],
    when: 'Quand le mauvais cas compte plus que le cas moyen.',
  },
  logit: {
    id: 'logit', name: 'Régression logistique', short: 'Logistique', fam: 'stat', explain: 1, data: 'peu', live: true,
    uncertainty: 'Probabilité calibrée', idea: 'Il donne une probabilité, entre 0 et 100 %, à partir de vos variables.',
    pros: ['Probabilités bien calibrées.', 'Coefficients lisibles (rapports de cotes).'],
    cons: ['Frontière droite : rate les zones en bande ou en îlot.'],
    when: 'Pour répondre par oui ou non, et expliquer pourquoi.',
  },
  lstm: {
    id: 'lstm', name: 'LSTM, GRU (réseaux récurrents)', short: 'LSTM', fam: 'deep', explain: 3, data: 'beaucoup',
    uncertainty: 'Ensembles, sorties quantiles', idea: 'Un réseau qui lit la série dans l’ordre et garde ce qui compte en mémoire.',
    pros: ['Capte des dépendances longues.', 'Modélise plusieurs séries ensemble.'],
    cons: ['Long à entraîner, très gourmand en données.', 'Souvent égalé par le boosting à moindre coût.'],
    when: 'Des milliers de séries qui se ressemblent.',
  },
  patchtst: {
    id: 'patchtst', name: 'Transformers (PatchTST, TFT)', short: 'Transformer', fam: 'deep', explain: 3, data: 'beaucoup',
    uncertainty: 'Sorties quantiles', idea: 'La série est coupée en morceaux, et le modèle choisit ceux qui l’aident.',
    pros: ['État de l’art sur de nombreux jeux, longs horizons.', 'Multivarié, covariables (TFT).'],
    cons: ['Entraîné de zéro sur chaque jeu : ne se transpose pas.', 'Infrastructure GPU, réglages lourds.'],
    when: 'Beaucoup de séries, et une équipe pour s’en occuper.',
  },
  timestral: {
    id: 'timestral', name: 'Modèle de fondation (Timestral, Chronos, TimesFM)', short: 'Timestral', fam: 'fondation', explain: 3, data: 'peu', live: true,
    uncertainty: 'Native : 21 quantiles', idea: 'Il a déjà appris sur des milliers de séries. Il prévoit la vôtre sans entraînement.',
    pros: ['Aucun entraînement : utile dès la première semaine de données.', 'Fourchette probabiliste complète.', 'Timestral-5M tient dans un navigateur.'],
    cons: ['Ne connaît pas votre métier : un bon modèle avec covariables (vent prévu) le bat.', 'Boîte noire, résultats à valider en backtest.'],
    when: 'Pour démarrer vite, même avec peu d’historique.',
  },
  evt: {
    id: 'evt', name: 'Lois des extrêmes (GEV, POT)', short: 'Extrêmes', fam: 'special', explain: 2, data: 'moyen',
    uncertainty: 'Intervalle sur le niveau de retour', idea: 'Un modèle fait pour les records, comme la rafale qui revient une fois tous les 50 ans.',
    pros: ['Seule approche sérieuse pour les événements rares.'],
    cons: ['Peu de données par construction : intervalles larges.'],
    when: 'Pour dimensionner un ouvrage, assurer un risque, prévoir une crue.',
  },
  iforest: {
    id: 'iforest', name: 'Isolation Forest, résidus', short: 'Anomalies', fam: 'special', explain: 2, data: 'moyen',
    uncertainty: 'Score d’anomalie', idea: 'Il repère ce qui se distingue du reste, sans avoir besoin d’exemples de pannes.',
    pros: ['Détecte des dérives sans exemples de panne.'],
    cons: ['Fausses alertes à calibrer avec le terrain.'],
    when: 'Maintenance, contrôle qualité, fraude.',
  },
}
