// Les ressources, dans l'ordre de la page. `title` parle au visiteur sur la carte, `page` est le titre une fois ouverte.
export type Resource = { id: string; title: string; page?: string; note: string; lede?: string }
export const RESOURCE_LIST: Resource[] = [
  { id: 'cartes', title: 'Votre carte de visite', page: 'Mes cartes de visite', note: 'Des exemples, puis la vôtre à imprimer' },
  { id: 'avant-apres', title: 'Votre CV, avant et après', page: 'CV : avant, après', note: 'Sept secondes pour convaincre' },
  { id: 'palettes', title: 'Palette de couleurs', note: 'Pour un site, une charte ou un tableau de bord', lede: 'Changez une couleur, le tableau de bord suit.' },
  { id: 'visuel', title: 'Quel visuel choisir ?', note: 'Le bon graphique en 3 questions', lede: 'Le bon graphique en 3 questions' },
  { id: 'modele', title: 'Quel modèle choisir ?', note: 'Pour prédire vos données', lede: 'Répondez, le modèle suit' },
  { id: 'prompt', title: 'Améliorez vos prompts', note: 'Ce qui marche, testé et chiffré', lede: '135 façons de demander, testées et notées' },
  { id: 'open-data', title: 'Mes bases de données', note: 'Les sources que j’ouvre en premier', lede: 'Les sources que j’ouvre en premier' },
]
/** Pages rattachées à une ressource, sans carte à elles. */
export const SUB_PAGES: (Resource & { parent: string })[] = [
  { id: 'carte-de-visite', parent: 'cartes', title: 'Votre carte de visite', note: '' },
]
