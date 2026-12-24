import type { IconName } from '../components/Icon'

export type ArticleMeta = { slug: string; title: string; kind: string; minutes: number; summary: string; icon: IconName }

export const articles: ArticleMeta[] = [
  { slug: 'impact-energie-vivant', title: "L’énergie propre a un prix. Demandez-lui.", kind: 'Article interactif', minutes: 12, icon: 'leaf',
    summary: "Éoliennes, panneaux solaires, barrages, lignes électriques : ce que la recherche a mesuré sur douze espèces, le jour et la nuit, et ce qui les protège." },
  { slug: 'je-suis-un-kwh', title: 'Je suis un kilowattheure', kind: 'Récit interactif', minutes: 7, icon: 'bolt',
    summary: "Allumez la lumière, puis dépliez la généalogie d'un kilowattheure : 37 branches, 31 pays, 64 métiers. Personne ne sait le faire seul." },
  { slug: 'quiz-type-energie', title: "Quiz : quel type d'énergie êtes-vous ?", kind: 'Quiz', minutes: 2, icon: 'sparkles',
    summary: 'Six questions pour découvrir si vous êtes plutôt nucléaire, solaire, éolien ou hydraulique.' },
  { slug: 'carte-monde-energie', title: "L'atlas mondial de l'énergie", kind: 'Atlas interactif', minutes: 5, icon: 'globe',
    summary: "Le mix électrique, les centrales et les échanges de chaque pays, sur une seule carte à ouvrir en plein écran." },
]
