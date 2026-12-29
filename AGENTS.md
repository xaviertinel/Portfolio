# Notes de relecture pour les assistants

- Accessibilité. Le lien « Aller au contenu » cible `main#contenu` dans `src/App.tsx`. Conserver `tabIndex={-1}` pour que l’activation avec Entrée y transfère le focus. Vérifié dans Chromium sur 29 routes en format bureau et 4 en format mobile.
- Performance. `npm run build` compile le site et vérifie les types. Le bundle JavaScript d’entrée pèse environ 585 Ko après compression gzip. Vite signale que les imports statiques de `CardAlbum` dans `Home.tsx` et `ResArt.tsx` empêchent son import dynamique dans `Resources.tsx` de l’isoler dans un fichier séparé.
- Publication. GitHub Pages sert la branche `gh-pages` sous `/Portfolio/`. Le script `scripts-deploy-ghpages.sh` applique cette base et génère les pages statiques des routes.
- Démo nucléaire sur téléphone. `Swipe` dans `src/demos/Cnpe.tsx` donne au cadre la hauteur de la version affichée. Ne pas remettre de hauteur minimale ni de centrage vertical : la version la plus courte laissait un grand vide.
- CV. Le bouton de `/cv` télécharge `public/CV-Xavier-Tinel.pdf`, dérivé du CV de base validé par Xavier. Avant de le remplacer : retirer le numéro de téléphone du texte et des liens du PDF, et garder anonymes les clients que le site ne nomme pas.
- Titres animés. `SplitTitle` (`src/components/Motion.tsx`) traduit son texte avant de le découper. Laisser `PageTranslator` le traduire après la découpe relance celle-ci sans fin et le titre reste caché.
