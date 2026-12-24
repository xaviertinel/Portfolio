import type { FlatName } from '../../components/Fluent'

// ────────────────────────────────────────────────────────────────
//  Le tour guidé : cinq mini-jeux, cinq pages. Tous les réglages de
//  difficulté sont ici, avec les textes de Bola.
//  Le même parcours sert à la visite guidée, sans les jeux.
// ────────────────────────────────────────────────────────────────

export const CFG = {
  /** Fusion : tuile à atteindre ; à ce palier, on passe directement à la page. */
  fusion: { goal: 64, size: 4 },
  /** Fioles : nombre de couleurs, fioles vides en plus, contenance, nombre de coups minimum d'une solution. */
  fioles: { colors: 4, empty: 2, capacity: 4, minMoves: 7, maxMoves: 14 },
  /** Nuance : niveau à dépasser, durée de la partie, pénalité d'erreur (s), écart de luminosité (points de %). */
  nuance: { goalLevel: 8, seconds: 40, penalty: 3, startDelta: 22, minDelta: 4, stepDelta: 2.2, maxGrid: 8 },
  /** Traversée : largeur en cases, voies de circulation (de bas en haut). Vitesse en cases par seconde. */
  traversee: {
    /** Largeur jouable, en cases (deux colonnes de décor en plus, une de chaque côté). */
    cols: 7,
    /** Durée d'un saut, en secondes. */
    hop: 0.13,
    /** Voies, du bas vers le haut. Vitesse en cases par seconde, dir 1 = vers la droite.
     *  Le lapin part d'une forêt et rejoint l'autre : routes, voies ferrées, tram et pistes cyclables
     *  sont à éviter, l'herbe est un répit. Sur l'eau (un canal), il faut au contraire sauter sur ce
     *  qui flotte : bateaux, barils abandonnés, rondins. look : le dessin des mobiles ; gap : de l'espace en plus
     *  entre deux passages (le train).
     *  Après la dernière voie vient la ligne d'arrivée. */
    lanes: [
      { kind: 'grass' },
      { kind: 'road', look: 'car', speed: 2.4, dir: 1, len: 1, count: 2 },
      { kind: 'road', look: 'van', speed: 1.8, dir: -1, len: 2, count: 2 },
      { kind: 'grass' },
      { kind: 'rail', look: 'train', speed: 9, dir: 1, len: 7, count: 1, gap: 20 },
      { kind: 'grass' },
      { kind: 'bike', look: 'bike', speed: 2.0, dir: -1, len: 1, count: 2 },
      { kind: 'rail', look: 'tram', speed: 2.6, dir: 1, len: 4, count: 1, gap: 4 },
      { kind: 'grass' },
      { kind: 'water', look: 'boat', speed: 1.2, dir: 1, len: 3, count: 2 },
      { kind: 'water', look: 'barrel', speed: 1.0, dir: -1, len: 1, count: 5 },
      { kind: 'water', look: 'log', speed: 1.6, dir: 1, len: 3, count: 2 },
      { kind: 'water', look: 'boat', speed: 1.4, dir: -1, len: 3, count: 2 },
      { kind: 'grass' },
      { kind: 'road', look: 'car', speed: 3.6, dir: -1, len: 1, count: 3 },
      { kind: 'road', look: 'truck', speed: 2.8, dir: -1, len: 2, count: 2 },
      { kind: 'grass' },
      { kind: 'road', look: 'bus', speed: 1.6, dir: 1, len: 3, count: 2 },
      { kind: 'road', look: 'car', speed: 2.6, dir: -1, len: 1, count: 3 },
      { kind: 'grass' },
      { kind: 'rail', look: 'train', speed: 10, dir: -1, len: 7, count: 1, gap: 22 },
      { kind: 'bike', look: 'bike', speed: 2.4, dir: 1, len: 1, count: 3 },
    ] as Lane[],
  },
  /** Le mot : essais, et les mots possibles (5 lettres, sans accent). */
  mot: {
    tries: 6,
    words: ['APPEL', 'ECRIT', 'ECRIS', 'EMAIL', 'TEXTO', 'VISIO', 'VOCAL', 'ENVOI', 'SIGNE', 'SALUT', 'HELLO', 'SYMPA', 'MERCI', 'SUPER', 'BRAVO', 'PARLE', 'SUJET', 'IDEES', 'ENVIE', 'LIENS', 'DISPO', 'DEVIS', 'AIDER', 'UTILE', 'OFFRE'],
  },
}

export type Look = 'car' | 'van' | 'bus' | 'truck' | 'bike' | 'train' | 'tram' | 'boat' | 'barrel' | 'log'
export type Lane =
  | { kind: 'grass' }
  | { kind: 'road' | 'bike' | 'rail' | 'water'; look: Look; speed: number; dir: 1 | -1; len: number; count: number; gap?: number }

export type StepId = 'fusion' | 'fioles' | 'nuance' | 'traversee' | 'mot'

export type Step = {
  id: StepId
  /** Nom du jeu, règle en une ligne, et icône. */
  name: string; rule: string; icon: FlatName
  /** Jeu infini : on débloque à un palier, sans couper la partie. */
  endless: boolean
  /** Ce que Bola dit avant le jeu. */
  intro: string
  /** La page débloquée. */
  to: string; page: string; pageIcon: FlatName
  /** Section à montrer sur la page, et le libellé du bouton. */
  anchor?: string; anchorLabel?: string
  /** Ce que Bola dit en arrivant sur la page, après le jeu. */
  arrive: string
  /** Ce qu'il dit dans la visite guidée sans jeu. */
  visit: string
}

export const STEPS: Step[] = [
  {
    id: 'fusion', name: 'Fusion', icon: 'puzzle', endless: false,
    rule: `Fusionnez les blocs pour atteindre ${CFG.fusion.goal}.`,
    intro: `Premier jeu. Faites glisser les blocs : deux pareils fusionnent. Atteignez ${CFG.fusion.goal} et je vous présente Xavier.`,
    to: '/a-propos', page: 'À propos', pageIcon: 'busts', anchor: 'objets', anchorLabel: 'Voir ses objets',
    arrive: 'Voici Xavier. Ingénieur Centrale, data scientist en R&D chez EDF Renouvelables, puis consultant en stratégie énergie depuis 2022. Plus bas, neuf objets racontent le reste : touchez-en un.',
    visit: 'Hola ! Je suis Bola ! Je vous présente Xavier, ingénieur Centrale, data scientist en R&D chez EDF, puis consultant en stratégie énergie depuis 2022. Plus bas, neuf objets le présentent.',
  },
  {
    id: 'fioles', name: 'Fioles', icon: 'gear', endless: false,
    rule: 'Triez les couleurs, une seule par fiole.',
    intro: 'Deuxième jeu. Touchez une fiole, puis celle où verser. Une couleur ne se verse que sur la même couleur, ou dans une fiole vide.',
    to: '/projets/enedis-veille-mobilite', page: 'Électrifier une flotte', pageIcon: 'bolt', anchor: 'demo', anchorLabel: 'Ouvrir la démo',
    arrive: 'Trier, combiner, ne rien perdre en route : c’est ce projet. Trois ans de recherche pour Enedis, pour passer une flotte à l’électrique sans retarder une intervention.',
    visit: 'Son projet le plus long : trois ans de recherche pour Enedis, plus de 60 expérimentations analysées, pour électrifier une flotte d’intervention sans retarder une seule intervention. La démo vous fait juger dix expérimentations publiques.',
  },
  {
    id: 'nuance', name: 'Nuance', icon: 'palette', endless: true,
    rule: 'Touchez la case d’une teinte différente.',
    intro: `Troisième jeu. Une case n’a pas tout à fait la même teinte : touchez-la. La grille grandit à chaque fois. Dépassez le niveau ${CFG.nuance.goalLevel}.`,
    to: '/ressources/visuel', page: 'Quel visuel choisir ?', pageIcon: 'chart',
    arrive: 'Vos yeux viennent de chercher une nuance. Un bon graphique évite cet effort au lecteur. Cette ressource gratuite aide à choisir le bon visuel en trois questions, parmi 32 fiches.',
    visit: 'Xavier partage aussi ses outils, gratuitement. Celui-ci aide à choisir le bon graphique en trois questions, parmi 32 fiches, puis à le désencombrer pas à pas.',
  },
  {
    id: 'traversee', name: 'Traversée', icon: 'rabbit', endless: false,
    rule: 'Aidez le lapin à rejoindre l’autre forêt.',
    intro: 'Touchez pour sauter. Évitez ce qui roule, montez sur ce qui flotte !',
    to: '/articles', page: 'L’énergie et le vivant', pageIcon: 'seedling', anchor: 'impact-energie-vivant', anchorLabel: 'Voir l’article',
    arrive: 'Routes, lignes, barrages : le vivant traverse nos infrastructures tous les jours. Dans cet article interactif, Xavier montre ce que la recherche a mesuré sur douze espèces, et ce qui les protège.',
    visit: 'Il écrit, aussi. Cet article interactif montre ce que la recherche a mesuré sur douze espèces face aux énergies renouvelables, et ce qui les protège.',
  },
  {
    id: 'mot', name: 'Le mot', icon: 'speech', endless: false,
    rule: 'Trouvez le mot de 5 lettres.',
    intro: 'Dernier jeu, 6 essais. Vert : bien placée. Jaune : mal placée.',
    to: '/contact', page: 'Contact', pageIcon: 'handshake',
    arrive: 'Tour terminé, bravo ! Il reste le plus simple : écrire à Xavier. Un poste, une mission ou une simple question, il répond sous 48 h.',
    visit: 'Fin de la visite. Un poste, une mission ou une simple question : écrivez-lui ici, il répond sous 48 h.',
  },
]
