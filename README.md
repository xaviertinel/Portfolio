# Portfolio de Xavier Tinel

Site interactif sur l'énergie et les données : des projets avec une démo à manipuler, des articles, des outils gratuits et un jeu de maths.

**[Voir le site](https://xaviertinel.github.io/Portfolio/)**

## Quelques projets

| Projet | Démo |
|---|---|
| [Maintenance nucléaire](https://xaviertinel.github.io/Portfolio/projets/edf-maintenance-cnpe), EDF | Dix-huit centrales, une leçon de data visualisation pour chacune |
| [Prédire le vent](https://xaviertinel.github.io/Portfolio/projets/edf-ps-prediction-eolien), EDF Renouvelables | Des modèles entraînés en direct dans le navigateur |
| [Mobilité électrique](https://xaviertinel.github.io/Portfolio/projets/enedis-veille-mobilite), Enedis | Cinq expérimentations publiques : marché ou raté ? |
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
