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
    uncertainty: 'Par les erreurs passées', idea: 'On recopie la même période du cycle précédent : même heure hier, même mois l’an dernier.',
    pros: ['Excellente référence dès qu’un cycle domine.', 'Capte un motif complexe sans rien ajuster.'],
    cons: ['Recopie aussi le bruit de la période précédente.', 'Aucune tendance.'],
    when: 'Référence pour toute série saisonnière.',
  },
  trend: {
    id: 'trend', name: 'Tendance linéaire', short: 'Tendance', fam: 'stat', explain: 1, data: 'peu', live: true,
    uncertainty: 'Intervalle de régression', idea: 'Une droite ajustée sur le temps, prolongée.',
    pros: ['Lisible par tout le monde.', 'Robuste quand la série dérive lentement (dégradation, croissance).'],
    cons: ['Aucun cycle.', 'Dangereuse à long terme : rien ne monte indéfiniment.'],
    when: 'Dérives lentes, avec peu de données.',
  },
  holt: {
    id: 'holt', name: 'Holt-Winters (lissage exponentiel)', short: 'Holt-Winters', fam: 'stat', explain: 1, data: 'moyen', live: true,
    uncertainty: 'Formules analytiques ou simulation', idea: 'Un niveau, une tendance et une saison mis à jour à chaque point, le passé récent pesant plus lourd.',
    pros: ['Très efficace sur les séries régulières avec saison.', 'Rapide, s’adapte en continu.', 'Souvent dans le peloton de tête des compétitions de prévision.'],
    cons: ['Une seule saisonnalité à la fois.', 'N’utilise pas de variables explicatives (météo, prix).'],
    when: 'Séries mensuelles ou hebdomadaires régulières.',
  },
  sarima: {
    id: 'sarima', name: 'SARIMA', short: 'SARIMA', fam: 'stat', explain: 2, data: 'moyen', live: true,
    uncertainty: 'Intervalles analytiques', idea: 'La valeur dépend de ses valeurs passées, de ses erreurs passées et de la même période du cycle précédent, après avoir rendu la série stationnaire.',
    pros: ['Cadre statistique solide, intervalles de confiance propres.', 'Bon sur les séries autocorrélées à court terme.', 'Accepte des variables externes (SARIMAX).'],
    cons: ['Réglage (p, d, q) délicat.', 'Linéaire : rate les effets de seuil.', 'Lent sur les longues séries très fines.'],
    when: 'Séries saisonnières stables, de taille moyenne.',
  },
  prophet: {
    id: 'prophet', name: 'Prophet', short: 'Prophet', fam: 'stat', explain: 1, data: 'moyen',
    uncertainty: 'Simulation de la tendance', idea: 'Une tendance par morceaux, plusieurs saisonnalités et des jours fériés, additionnés.',
    pros: ['Gère plusieurs cycles (jour, semaine, année) et les jours fériés.', 'Résultats lisibles, composante par composante.'],
    cons: ['Souvent battu par un bon modèle de boosting.', 'Tendance parfois trop sûre d’elle.'],
    when: 'Séries de gestion quotidiennes avec effets calendaires.',
  },
  linear: {
    id: 'linear', name: 'Régression linéaire', short: 'Linéaire', fam: 'stat', explain: 1, data: 'peu', live: true,
    uncertainty: 'Intervalle de prédiction', idea: 'La cible est une somme pondérée des variables.',
    pros: ['Lisible, chaque coefficient se commente.', 'Extrapole proprement hors de la zone d’entraînement.', 'Très peu de données suffisent.'],
    cons: ['Rate les courbes, seuils et interactions.', 'Sensible aux valeurs aberrantes.'],
    when: 'Relations à peu près droites, peu de données, besoin d’expliquer.',
  },
  ridge: {
    id: 'ridge', name: 'Ridge / Lasso', short: 'Ridge, Lasso', fam: 'stat', explain: 1, data: 'peu',
    uncertainty: 'Rééchantillonnage', idea: 'Une régression linéaire qui pénalise les gros coefficients ; le Lasso en met certains à zéro.',
    pros: ['Stable avec beaucoup de variables corrélées.', 'Le Lasso sélectionne les variables utiles.'],
    cons: ['Toujours linéaire.', 'La pénalité se règle par validation croisée.'],
    when: 'Beaucoup de variables explicatives, peu d’observations.',
  },
  poly: {
    id: 'poly', name: 'Régression polynomiale', short: 'Polynôme', fam: 'stat', explain: 2, data: 'peu', live: true,
    uncertainty: 'Intervalle de prédiction', idea: 'Une régression linéaire sur x, x², x³… : elle peut se courber.',
    pros: ['Suit des courbes douces avec peu de paramètres.'],
    cons: ['Oscille aux extrémités (effet Runge).', 'Explose dès qu’on sort de la zone connue.'],
    when: 'Courbes lisses, sans plateau net, à l’intérieur de la zone observée.',
  },
  sigmoid: {
    id: 'sigmoid', name: 'Modèle physique (sigmoïde)', short: 'Sigmoïde', fam: 'stat', explain: 1, data: 'peu', live: true,
    uncertainty: 'Résidus', idea: 'On impose la forme connue de la physique, ici une courbe en S, et on n’ajuste que trois paramètres.',
    pros: ['Trois paramètres, tous interprétables (puissance max, vent à mi-puissance, pente).', 'Reste plausible hors des données.'],
    cons: ['Faux si la réalité s’écarte de la forme imposée (bridage, givre, sillage).'],
    when: 'Quand la physique donne la forme : courbe de puissance, saturation, croissance logistique.',
  },
  knn: {
    id: 'knn', name: 'k plus proches voisins', short: 'k voisins', fam: 'ml', explain: 2, data: 'moyen', live: true,
    uncertainty: 'Dispersion des voisins', idea: 'On cherche les k situations passées les plus semblables et on fait la moyenne de ce qui s’est passé ensuite.',
    pros: ['Aucune hypothèse de forme.', 'La méthode des analogues, chère aux météorologues.'],
    cons: ['Plate dès qu’on sort des situations connues.', 'Lente sur de gros volumes, sensible à l’échelle des variables.'],
    when: 'Relations irrégulières, situations qui se répètent.',
  },
  tree: {
    id: 'tree', name: 'Arbre de décision', short: 'Arbre', fam: 'ml', explain: 1, data: 'moyen', live: true,
    uncertainty: 'Faible, sauf en forêt', idea: 'Une suite de questions « vent > 9 m/s ? » qui découpe les données en cases, une valeur par case.',
    pros: ['Se lit comme une règle métier.', 'Capte les seuils et les interactions.'],
    cons: ['Prédiction en escalier.', 'Instable : quelques points changent tout l’arbre.', 'N’extrapole pas.'],
    when: 'Pour expliquer une règle, rarement pour prévoir seul.',
  },
  forest: {
    id: 'forest', name: 'Forêt aléatoire', short: 'Forêt', fam: 'ml', explain: 2, data: 'moyen', live: true,
    uncertainty: 'Dispersion entre arbres, forêts quantiles', idea: 'Des centaines d’arbres entraînés sur des tirages différents, dont on fait la moyenne.',
    pros: ['Robuste sans presque aucun réglage.', 'Capte les non-linéarités et les interactions.', 'Classe l’importance des variables.'],
    cons: ['N’extrapole pas : plafonne au maximum vu en entraînement.', 'Lourde à embarquer.'],
    when: 'Premier modèle non linéaire à essayer sur données tabulaires.',
  },
  xgb: {
    id: 'xgb', name: 'Gradient boosting (XGBoost, LightGBM)', short: 'XGBoost', fam: 'ml', explain: 2, data: 'moyen', live: true,
    uncertainty: 'Régression quantile, conformal', idea: 'Des petits arbres ajoutés un par un, chacun corrigeant les erreurs des précédents.',
    pros: ['Souvent le meilleur sur données tabulaires.', 'Utilise très bien les variables externes (vent prévu, calendrier).', 'Rapide, mature, explicable avec SHAP.'],
    cons: ['N’extrapole pas, comme tous les arbres.', 'Sur-apprend si on le règle mal.', 'Ne voit pas le temps : il faut lui fabriquer des variables de retard.'],
    when: 'Prévision avec des covariables, données tabulaires de taille moyenne à grande.',
  },
  mlp: {
    id: 'mlp', name: 'Réseau de neurones (MLP)', short: 'Réseau', fam: 'deep', explain: 3, data: 'beaucoup', live: true,
    uncertainty: 'Ensembles, dropout', idea: 'Des couches de neurones qui apprennent n’importe quelle forme de fonction.',
    pros: ['Approximateur universel : courbes douces, interactions.', 'Passe à l’échelle des très gros volumes.'],
    cons: ['Demande beaucoup de données et de réglages.', 'Boîte noire, résultat qui varie d’un entraînement à l’autre.'],
    when: 'Grands volumes, relations complexes et douces.',
  },
  gp: {
    id: 'gp', name: 'Processus gaussien', short: 'Proc. gaussien', fam: 'ml', explain: 2, data: 'peu', live: true,
    uncertainty: 'Native : chaque prédiction a son écart type', idea: 'Une loi sur les fonctions : la prédiction est d’autant plus incertaine qu’on s’éloigne des points connus.',
    pros: ['Incertitude honnête, qui s’élargit là où il manque des données.', 'Excellent avec peu de points.'],
    cons: ['Coût en n³ : impraticable au-delà de quelques milliers de points sans approximation.', 'Le choix du noyau compte.'],
    when: 'Peu de données, besoin de savoir où le modèle doute.',
  },
  svr: {
    id: 'svr', name: 'SVR (machines à vecteurs de support)', short: 'SVR', fam: 'ml', explain: 3, data: 'moyen',
    uncertainty: 'Peu naturelle', idea: 'Une fonction dans un espace transformé par un noyau, qui ignore les petites erreurs.',
    pros: ['Robuste aux valeurs aberrantes.', 'Bon sur des jeux moyens et propres.'],
    cons: ['Réglages sensibles (C, epsilon, noyau).', 'Supplanté par le boosting dans la plupart des cas.'],
    when: 'Jeux de taille moyenne, peu bruités.',
  },
  quantile: {
    id: 'quantile', name: 'Régression quantile', short: 'Quantile', fam: 'stat', explain: 1, data: 'moyen',
    uncertainty: 'C’est son objet : P10, P50, P90', idea: 'On ne prédit pas la moyenne mais un quantile : la valeur qui ne sera dépassée qu’une fois sur dix.',
    pros: ['Donne directement une fourchette.', 'Utile pour un P90 bancable ou un engagement de production.'],
    cons: ['Un modèle par quantile, qui peuvent se croiser.'],
    when: 'Quand la décision dépend du risque, pas de la moyenne.',
  },
  logit: {
    id: 'logit', name: 'Régression logistique', short: 'Logistique', fam: 'stat', explain: 1, data: 'peu', live: true,
    uncertainty: 'Probabilité calibrée', idea: 'Une probabilité qui suit une courbe en S d’une combinaison linéaire des variables.',
    pros: ['Probabilités bien calibrées.', 'Coefficients lisibles (rapports de cotes).'],
    cons: ['Frontière droite : rate les zones en bande ou en îlot.'],
    when: 'Classification simple, besoin d’expliquer.',
  },
  lstm: {
    id: 'lstm', name: 'LSTM, GRU (réseaux récurrents)', short: 'LSTM', fam: 'deep', explain: 3, data: 'beaucoup',
    uncertainty: 'Ensembles, sorties quantiles', idea: 'Un réseau qui lit la série pas à pas et garde une mémoire.',
    pros: ['Capte des dépendances longues.', 'Modélise plusieurs séries ensemble.'],
    cons: ['Long à entraîner, très gourmand en données.', 'Souvent égalé par le boosting à moindre coût.'],
    when: 'Très grands volumes de séries liées.',
  },
  patchtst: {
    id: 'patchtst', name: 'Transformers (PatchTST, TFT)', short: 'Transformer', fam: 'deep', explain: 3, data: 'beaucoup',
    uncertainty: 'Sorties quantiles', idea: 'La série est découpée en morceaux, et un mécanisme d’attention choisit les passages utiles.',
    pros: ['État de l’art sur de nombreux jeux, longs horizons.', 'Multivarié, covariables (TFT).'],
    cons: ['Entraîné de zéro sur chaque jeu : ne se transpose pas.', 'Infrastructure GPU, réglages lourds.'],
    when: 'Beaucoup de séries, équipe outillée.',
  },
  timestral: {
    id: 'timestral', name: 'Modèle de fondation (Timestral, Chronos, TimesFM)', short: 'Timestral', fam: 'fondation', explain: 3, data: 'peu', live: true,
    uncertainty: 'Native : 21 quantiles', idea: 'Un transformer pré-entraîné sur un immense corpus de séries, surtout synthétiques, qui prévoit une série jamais vue sans entraînement (zero-shot).',
    pros: ['Aucun entraînement : utile dès la première semaine de données.', 'Fourchette probabiliste complète.', 'Timestral-5M tient dans un navigateur.'],
    cons: ['Ne connaît pas votre métier : un bon modèle avec covariables (vent prévu) le bat.', 'Boîte noire, résultats à valider en backtest.'],
    when: 'Démarrage rapide, nombreuses séries, peu d’historique.',
  },
  evt: {
    id: 'evt', name: 'Lois des extrêmes (GEV, POT)', short: 'Extrêmes', fam: 'special', explain: 2, data: 'moyen',
    uncertainty: 'Intervalle sur le niveau de retour', idea: 'Une loi faite pour les maxima : la rafale qui revient une fois tous les 50 ans.',
    pros: ['Seule approche sérieuse pour les événements rares.'],
    cons: ['Peu de données par construction : intervalles larges.'],
    when: 'Dimensionnement, assurance, rafales, crues.',
  },
  iforest: {
    id: 'iforest', name: 'Isolation Forest, résidus', short: 'Anomalies', fam: 'special', explain: 2, data: 'moyen',
    uncertainty: 'Score d’anomalie', idea: 'On repère ce qui s’isole facilement, ou ce qui s’écarte de la prévision d’un modèle du fonctionnement normal.',
    pros: ['Détecte des dérives sans exemples de panne.'],
    cons: ['Fausses alertes à calibrer avec le terrain.'],
    when: 'Maintenance prédictive, contrôle qualité.',
  },
}
