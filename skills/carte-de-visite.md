---
name: carte-de-visite
description: Crée des cartes de visite recto verso drôles et mémorables, avec QR code, prêtes pour l'imprimeur. Pour « fais-moi une carte de visite », « business card », une série ou une collection de cartes.
---

# Cartes de visite

Une carte réussie se comprend en deux secondes, fait sourire au verso et donne envie de scanner. Chaque carte est une petite affiche avec une seule idée.

## 1. Partir de la personne

Demander en une fois, puis avancer :

- Nom, métier en deux ou trois mots, lien du QR code
- L'image à laisser : trois adjectifs, et ce qu'il ne faut surtout pas mettre en avant
- L'usage : salon, rendez-vous, candidature, collection

Si une réponse manque, prendre un choix raisonnable et le dire. Ne jamais inventer un chiffre, un diplôme ou un client.

## 2. Trouver l'idée : le recto pose, le verso répond

Prendre un objet que tout le monde reconnaît et y glisser le nom. Le verso apporte la chute, qui dit quelque chose de la personne ou invite à la contacter.

| Recto | Verso |
|---|---|
| Glisser pour rencontrer | Déverrouillé, enchanté |
| 404, ennui introuvable | Vous étiez au bon endroit |
| Le mot « Centré » qui sort du cadre | Vous aussi, ça vous gêne ? |
| Un bouton « Cliquez ici » | Vous venez de cliquer sur du papier |
| Un nom flou, puis net | On fait le point ? |
| Données brutes, tout est brouillé | Données propres, même mise en page |

Familles qui marchent : interfaces (bouton, curseur, notification), jeux de société, panneaux et plans, objets du quotidien, erreurs informatiques, jeux avec les lettres du nom.

Tests avant de dessiner :

- Le nom fait-il partie de l'image, ou est-il posé à côté ? Le premier cas gagne presque toujours
- La blague marche-t-elle sans explication ?
- Le lien avec la personne est-il clair ?
- Une carte brouillée ou une fausse erreur peut passer pour un défaut d'impression : la garder pour une série, jamais comme carte unique

Proposer de dix à vingt idées très différentes, puis ne développer que celles qui plaisent. Garder au moins une carte classique : grand nom, métier, code.

## 3. Règles de design

- Une idée, un aplat de couleur vif, deux ou trois couleurs au plus
- Recto et verso forment une paire : même fond ou même univers, mêmes polices, mêmes couleurs
- Ne rien répéter : si le nom est au recto, le verso porte la chute, le code et au plus le métier
- Pas de mail, de téléphone ni d'adresse si le lien les contient déjà
- Le QR code se pose directement sur le fond, sans cadre
- Titres très grands, dans une police étroite et grasse. Petits textes au moins à 7 points
- Au moins 4 mm entre le texte et le bord, et autant entre le texte et le QR code
- Un objet dessiné simplement, en formes géométriques, vaut mieux qu'un faux relief. Pas de dégradé ni de fausse texture sans raison
- Un symbole connu doit être juste : vrai pictogramme libre de droits plutôt qu'une imitation
- Pas de logo de marque ni de personnage protégé : garder l'idée, changer le dessin
- Pas de numérotation tant que la série n'est pas figée
- Dans un album, deux cartes de même couleur ne se suivent pas

Polices libres qui fonctionnent : Bebas Neue et Anton pour les titres, Barlow Condensed pour les petits textes, Reenie Beanie pour une écriture à la main crédible.

## 4. Construire en SVG

Repère de 850 × 550 unités, soit 85 × 55 mm : une unité vaut 0,1 mm. Chaque face est une fonction qui renvoie du SVG, donc un nom se change partout d'un coup.

Ajuster un texte à une boîte **sans le déformer**, avec les mesures réelles de la police :

```js
const ink = (t, font) => { ctx.font = font; const m = ctx.measureText(t);
  return { l: -m.actualBoundingBoxLeft/100, r: m.actualBoundingBoxRight/100, u: m.actualBoundingBoxAscent/100 } } // corps de 100 px
function fit(lines, x, y, w, h, font, lh = 1) {
  const cap = ink('H', font).u, wide = Math.max(...lines.map(l => ink(l, font).r - ink(l, font).l))
  const s = Math.min(w / wide, h / (cap + (lines.length - 1) * lh))
  return lines.map((l, i) => ({ text: l, size: s, x: x - ink(l, font).l * s, y: y + (cap + i * lh) * s }))
}
```

Avec les capitales accentuées, garder un interligne d'au moins 0,93 et de l'air au-dessus de la première ligne : l'accent du É dépasse.

Attendre que les polices soient chargées avant de mesurer. Tester avec un nom court et un nom très long.

## 5. QR code

- Bibliothèque `qrcode` : `QRCode.create(lien, { errorCorrectionLevel: 'M' })`, puis dessiner les modules en un seul tracé
- Au moins 20 mm de côté, avec quatre modules vides tout autour
- Foncé sur clair. Un code clair sur fond foncé est lu par la plupart des téléphones récents, mais pas par toutes les applis : prévenir et faire tester
- Rouge, orange foncé et vert moyen derrière un code noir manquent de contraste : éclaircir le fond
- Pour écrire par-dessus, passer en correction `H`, ne pas couvrir plus d'un cinquième du code et ne jamais toucher les trois grands carrés
- Vérifier chaque code avec un décodeur (`pyzbar` ou `jsQR`) sur l'image finale, puis avec un vrai téléphone sur une épreuve imprimée

## 6. Relire

Rendre toutes les faces en image et les regarder côte à côte, recto avec verso :

- Rien ne se chevauche, rien ne touche le bord par accident
- La chute se lit en premier au verso
- L'orthographe, les accents et le lien sont justes
- La carte reste lisible à la taille réelle de 85 mm

Montrer, demander ce qui plaît carte par carte, et ne retoucher que ce qui est critiqué. Quand une version précédente est préférée, y revenir exactement.

## 7. Préparer l'impression

- Format 85 × 55 mm, plus 3 mm de fond perdu de chaque côté : fichier de 91 × 61 mm, fond prolongé jusqu'au bout
- PDF vectoriel avec polices intégrées ou vectorisées, sinon image à 600 points par pouce au moins
- Une page recto et une page verso par carte
- Les couleurs très vives perdent de l'éclat en impression CMJN : commander une épreuve
- Papier mat de 350 g ou plus pour les aplats. Commencer par une petite série, garder les cartes que les gens montrent autour d'eux
