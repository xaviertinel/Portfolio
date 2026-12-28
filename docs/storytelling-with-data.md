# Storytelling with Data : ce que j'en retiens

Notes de travail, rédigées avec mes mots, à partir des livres et du site de Cole Nussbaumer Knaflic
(storytellingwithdata.com, chart guide, *Before & After*, exercices *Let's Practice!*), des dépôts
qui reproduisent ses graphiques en Python et en R, et d'une présentation type (« Trixx »).
Rien n'est copié : c'est une grille de lecture pour mes propres visuels.
Elle sert la démo CNPE (18 leçons) et la ressource « Quel visuel choisir ? ».

## 1. Les six réflexes, dans l'ordre

1. **Le contexte avant l'outil.** Qui lit ? Que doit-il savoir ou faire ? Quel ton ? On écrit d'abord
   l'idée clé : une phrase complète, un point de vue, ce qui est en jeu. Ensuite l'histoire en trois minutes.
   Les deux tiennent sur un post-it, sans données.
2. **Choisir un visuel efficace.** Une poignée de formes suffit presque toujours : texte (grand chiffre),
   tableau, carte de chaleur, nuage de points, courbes, pente, barres (verticales, horizontales, empilées),
   cascade, aires carrées.
3. **Désencombrer.** Chaque élément coûte de l'attention : cadre, grille, marqueurs, légende,
   décimales, ombres. On retire jusqu'à ce que retirer abîme le sens.
4. **Diriger l'attention.** Gris partout, une couleur pour le message. Taille, position, gras
   pour hiérarchiser. Test : où va l'œil en premier ?
5. **Penser comme un designer.** L'affordance (ce qui se voit doit se comprendre), l'accessibilité
   (texte lisible, pas de couleur seule pour porter le sens), l'esthétique (alignements, blancs) et
   l'adhésion (montrer plusieurs versions à son public).
6. **Raconter.** Un début (le contexte, l'enjeu), un milieu (la tension, ce qui pourrait arriver si
   rien ne change), une fin (l'appel à l'action). La répétition aide : dire ce qu'on va dire, le dire,
   redire ce qu'on a dit.

## 2. Explorer n'est pas expliquer

L'analyse exploratoire cherche des perles dans cent huîtres. La présentation explicative ne montre
que les perles. Les graphiques de recherche (courbes de survie, nuages complets) restent en annexe ;
le public reçoit le résultat, dans une forme qu'il peut répéter.

## 3. Choisir le graphique : les règles qui reviennent

| Situation | Forme | Le réglage qui change tout |
| --- | --- | --- |
| Comparer des catégories | Barres horizontales triées | Axe à zéro, libellés à gauche |
| Deux valeurs par catégorie | Points reliés (haltères) | L'axe peut ne pas partir de zéro |
| Évolution continue | Courbes | Étiquette au bout de la ligne, pointillés pour le projeté |
| Deux dates | Pente | Couleur pour le seul élément qui compte |
| Une part simple | Gaufre 10 × 10 ou grand chiffre | Une couleur pour la part, gris le reste |
| Du début à la fin | Cascade | Totaux neutres, ajouts et retraits opposés |
| Écart à une cible | Puces, barres divergentes | Fond gris pour les zones, pas de feux tricolores |
| Échelle d'accord | Barres divergentes | Neutre au centre, intensité aux extrêmes |
| Valeurs exactes | Tableau épuré | Couleur seulement sur les écarts |
| Planning | Gantt | Ligne « aujourd'hui », passé en clair |

À éviter presque toujours : camembert à plus de trois parts, radar, bulles, 3D, double axe vertical.
Le camembert reste acceptable pour dire « c'est la moitié ».

## 4. Les gestes « avant / après » les plus rentables

- Titre d'action à la place du titre descriptif : la phrase dit la conclusion, le graphique la prouve.
- Sous-titre pour l'unité, la période, la source.
- Étiquettes directes, légende supprimée.
- Tri décroissant, sauf ordre naturel.
- Cible ou seuil tracé, et la couleur réservée à ce qui est du mauvais côté.
- Agréger au bon niveau (le jour plutôt que dix minutes, la population plutôt que l'individu).
- Annoter l'anomalie au lieu d'ajouter des données.
- Projeter : afficher le rythme réel face au rythme nécessaire, hypothèse écrite.
- Construire progressivement en présentation (barre par barre, série par série).
- Quand le temps manque, nettoyer le tableau vaut mieux qu'un graphique bâclé.

## 5. Ce que la présentation « Trixx » montre en plus

- Une grande idée formulée en une phrase concrète et mémorable, posée dès le début.
- Un ordre du jour annoncé, et l'objectif de sortir de la réunion avec une décision.
- Une histoire choisie, avec l'analyse complète en annexe.
- Des barres remplacées par des points pour tenir plusieurs dimensions sur une seule ligne.
- Des barres divergentes « pas assez / juste bien / trop ».
- Les moyennes qui cachent les avis polarisés : montrer la distribution.
- Des verbatims pour donner un visage aux chiffres.
- Des options présentées selon l'appétit pour le risque, puis une recommandation claire.

## 6. Palette de référence

Gris : #231F20 (texte), #414040, #555655, #646369, #76787B, #828282, #929497, #A6A6A5, #BFBEBE.
Accents : bleu #174A7E / #4A81BF / #94B2D7, rouge #C3514E / #E6BAB7, vert #0C8040 / #9ABB59, orange #F79747.
Sur le site, l'accent est le bleu de la charte (#2546D4) et le rouge #C8322B pour l'alerte.

## 7. Où c'est appliqué sur le site

- `src/demos/cnpeCases.tsx` : 18 centrales, 18 leçons, chacune avec un avant, un après et ce qui change.
- `src/resources/ChartChooser.tsx` : parcours guidé, 28 fiches, atelier de désencombrement.
- `src/demos/BeforeAfter.tsx` : avant / après des autres projets.
