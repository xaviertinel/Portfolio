# Portfolio de Xavier Tinel

Site interactif sur l'énergie et les données : des projets avec une démo à manipuler, des articles, des outils gratuits et un jeu de maths.

**[Voir le site](https://xaviertinel.github.io/Portfolio/)**

## Quelques projets

| Projet | Démo |
|---|---|
| [Data visualisation](https://xaviertinel.github.io/Portfolio/projets/data-visualisation-nucleaire) | Dix-huit graphiques, avant et après, sur des données fictives |
| [Prédire le vent](https://xaviertinel.github.io/Portfolio/projets/prediction-eolienne) | Des modèles entraînés en direct dans le navigateur |
| [Mobilité électrique](https://xaviertinel.github.io/Portfolio/projets/electrification-flotte) | Cinq expérimentations publiques : marché ou raté ? |
| [Math Rush](https://xaviertinel.github.io/Portfolio/projets/mathware) | Des mini-jeux de maths de quelques secondes |

Les démos utilisent des données publiques, citées, ou fictives, signalées comme telles.

## Technique

Vite, React, TypeScript, GSAP et Lenis.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # vérifie les types et génère dist/
```

- `src/data/projects.ts` : les projets
- `src/data/site.ts` : les textes et les liens
- `src/demos/` : les démos interactives
- `src/resources/` : les outils gratuits

## Publication

Le site est sur GitHub Pages, branche `gh-pages` :

```bash
sh scripts-deploy-ghpages.sh "message"
```
