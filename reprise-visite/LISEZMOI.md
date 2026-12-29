# Reprise de la visite guidée

Xavier préfère cette version de la visite guidée à celle du site actuel. Le but : la mettre à la place de l'ancienne, avec un petit travail d'adaptation à la nouvelle version du site.

Ce dossier ne fait pas partie du site. Il sert de matière première et disparaît une fois la reprise finie.

## Ce qu'il contient

- `src/` : les fichiers complets de la visite, au même chemin que dans le site
- `fichiers-partages.diff` : les seules lignes changées dans les fichiers communs. À reporter à la main, car ces fichiers ont évolué depuis

## Ce que fait la visite

Un écran plein en cinq étapes, sans défilement ni sortie avant la fin : À propos (cinq objets), Projet (deux chiffres puis cinq cartes « Ça marche / Ça coince »), Outil (choix du graphique), Article (la pale à peindre), Contact.

À garder tel quel, ce sont des choix de Xavier :

- Bola parle en haut, et la Bola du coin est masquée pendant la visite
- Entrée fait avancer, rien n'avance tout seul
- Chaque étape tient dans une fenêtre de navigateur qui n'est pas en plein écran
- Le mode jeu est un interrupteur à côté du bouton « Visite guidée »
- Le bouton vient de React Bits, sans imitation

## À adapter

- [ ] Remplacer l'ancienne visite (`src/game/tour/Guide.tsx`, `startVisit` dans `src/pages/Home.tsx`) sans casser les mini-jeux, que les deux utilisent
- [ ] Projet : rester sans nom ni logo de client, comme le reste du site. Un chiffre client a déjà été retiré, il ne faut pas le remettre
- [ ] Contact : reprendre le fonctionnement actuel du site, qui prépare un e-mail, au lieu de l'envoi direct de `ContactPanel.tsx`. Changer aussi les phrases de Bola qui annoncent un envoi
- [ ] Cinq objets : la photo `src/assets/starter-pack.webp` montre encore les objets retirés (sabre, ceinture, sceau, tesseract). Demander à Xavier une nouvelle photo, ne pas en inventer une
- [ ] Couleurs, menu et textes : suivre la version actuelle du site
- [ ] Traduire les textes en anglais et en espagnol

## Preuve attendue

`npm run build` sans erreur, et la visite jouée du début à la fin sur ordinateur (1280 x 640) et sur téléphone (375 x 812), avec et sans le mode jeu. Montrer les captures à Xavier avant toute fusion ou mise en ligne.
