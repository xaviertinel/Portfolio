import type { IconName } from '../components/Icon'

export type ArticleMeta = { slug: string; title: string; kind: string; minutes: number; summary: string; icon: IconName }

export const articles: ArticleMeta[] = [
  { slug: 'impact-energie-vivant', title: "L’énergie propre a un prix. Demandez-lui.", kind: 'Article interactif', minutes: 12, icon: 'leaf',
    summary: "Éoliennes, panneaux solaires, barrages, lignes électriques : ce que la recherche a mesuré sur douze espèces, le jour et la nuit, et ce qui les protège." },
  { slug: 'carte-monde-energie', title: "L'atlas mondial de l'énergie", kind: 'Atlas interactif', minutes: 5, icon: 'globe',
    summary: "Le mix électrique, les centrales et les échanges de chaque pays, sur une seule carte à ouvrir en plein écran." },
  { slug: 'je-suis-un-kwh', title: 'Je suis un kWh', kind: 'Récit interactif', minutes: 45, icon: 'bolt',
    summary: "Allumez la lumière, puis dépliez l'histoire d'un kilowattheure : 163 récits qui s'enchaînent, et toute la Terre au bout. Personne ne sait le faire seul." },
  { slug: 'quiz-type-energie', title: 'Quel type d’énergie êtes-vous ?', kind: 'Quiz interactif', minutes: 4, icon: 'sparkles',
    summary: 'Dix petites situations du quotidien, un mix qui vous ressemble, et un chiffre sourcé à chaque réponse.' },
]
