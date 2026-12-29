# Notes de relecture pour les assistants

- Accessibilité. Le lien « Aller au contenu » cible `main#contenu` dans `src/App.tsx`. Conserver `tabIndex={-1}` pour que l’activation avec Entrée y transfère le focus. Vérifié dans Chromium sur 29 routes en format bureau et 4 en format mobile.
- Performance. Chaque page est un fichier à part (`src/routes.ts`), chargé avant l’affichage pour qu’aucune page ne saute. Une nouvelle page, démo ou ressource s’ajoute avec `chargeable()`, jamais par un import direct dans `App.tsx`. Bola, les mini-jeux et les dictionnaires anglais et espagnol se chargent à part.
- Icônes. `vite.config.ts` retire du site les graisses Phosphor non affichées. Pour une icône en `bold` ou `fill`, l’ajouter aux deux listes : `HEAVY` dans `vite.config.ts` et `Heavy` dans `src/components/Icon.tsx`.
- Retour arrière. Tout calque plein écran appelle `useBackToClose` (`src/lib/calque.ts`) : le retour du téléphone le ferme sans quitter la page. `src/lib/retour.ts` rend sa hauteur à la page retrouvée.
- Quiz. `public/energie` est une version compilée, sans ses sources dans ce dépôt. La reprise de partie (clé `energie-partie`, gardée un jour) a été ajoutée à la main dans `assets/index-*.js` : la remettre si le quiz est recompilé.
- Plan du site. `scripts-pages.mjs` écrit `sitemap.xml` à chaque publication. `robots.txt` est servi sous `/Portfolio/` ; les moteurs ne lisent que celui de la racine du domaine, donc le plan se déclare dans la Search Console.
- Publication. GitHub Pages sert la branche `gh-pages` sous `/Portfolio/`. Le script `scripts-deploy-ghpages.sh` applique cette base et génère les pages statiques des routes.
- Démo nucléaire sur téléphone. `Swipe` dans `src/demos/Cnpe.tsx` donne au cadre la hauteur de la version affichée. Ne pas remettre de hauteur minimale ni de centrage vertical : la version la plus courte laissait un grand vide.
- CV. Le bouton de `/cv` télécharge `public/CV-Xavier-Tinel.pdf`, dérivé du CV de base validé par Xavier. Avant de le remplacer : retirer le numéro de téléphone du texte et des liens du PDF, et garder anonymes les clients que le site ne nomme pas.
- Titres animés. `SplitTitle` (`src/components/Motion.tsx`) traduit son texte avant de le découper. Laisser `PageTranslator` le traduire après la découpe relance celle-ci sans fin et le titre reste caché.
