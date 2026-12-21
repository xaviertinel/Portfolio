import type { FlatName } from '../../components/Fluent'

// ────────────────────────────────────────────────────────────────
//  Le tour guidé : cinq mini-jeux, cinq pages. Tous les réglages de
//  difficulté sont ici, avec les textes de Bola.
//  Le même parcours sert à la visite guidée, sans les jeux.
// ────────────────────────────────────────────────────────────────

export const CFG = {
  /** Fusion : tuile à atteindre pour débloquer la page. La partie continue ensuite. */
  fusion: { goal: 128, size: 4 },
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
     *  road, bike, rail : ce qui roule est à éviter ; water : rondins et nénuphars où sauter ; grass : repos.
     *  look : le dessin des mobiles ; gap : de l'espace en plus entre deux passages (le train).
     *  Après la dernière voie vient la ligne d'arrivée. */
    lanes: [
      { kind: 'grass' },
      { kind: 'road', look: 'car', speed: 2.4, dir: 1, len: 1, count: 2 },
      { kind: 'road', look: 'van', speed: 1.8, dir: -1, len: 2, count: 2 },
      { kind: 'grass' },
      { kind: 'rail', look: 'train', speed: 9, dir: 1, len: 7, count: 1, gap: 20 },
      { kind: 'grass' },
      { kind: 'water', look: 'log', speed: 1.3, dir: 1, len: 3, count: 2 },
      { kind: 'water', look: 'lily', speed: 1.0, dir: -1, len: 1, count: 4 },
      { kind: 'water', look: 'log', speed: 1.7, dir: 1, len: 3, count: 2 },
      { kind: 'grass' },
      { kind: 'bike', look: 'bike', speed: 2.0, dir: 1, len: 1, count: 2 },
      { kind: 'grass' },
      { kind: 'road', look: 'bus', speed: 1.6, dir: -1, len: 3, count: 2 },
      { kind: 'road', look: 'car', speed: 3.0, dir: 1, len: 1, count: 2 },
      { kind: 'grass' },
      { kind: 'road', look: 'truck', speed: 1.5, dir: 1, len: 2, count: 2 },
      { kind: 'road', look: 'car', speed: 2.6, dir: -1, len: 1, count: 3 },
    ] as Lane[],
  },
  /** Le mot : essais, et les mots possibles (5 lettres, sans accent). */
  mot: {
    tries: 6,
    words: ['APPEL', 'ECRIT', 'ECRIS', 'EMAIL', 'TEXTO', 'VISIO', 'VOCAL', 'ENVOI', 'SIGNE', 'SALUT', 'HELLO', 'SYMPA', 'MERCI', 'SUPER', 'BRAVO', 'PARLE', 'SUJET', 'IDEES', 'ENVIE', 'LIENS', 'DISPO', 'DEVIS', 'AIDER', 'UTILE', 'OFFRE'],
  },
}

export type Look = 'car' | 'van' | 'bus' | 'truck' | 'bike' | 'train' | 'log' | 'lily'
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
    id: 'fusion', name: 'Fusion', icon: 'puzzle', endless: true,
    rule: `Fusionnez les blocs pour atteindre ${CFG.fusion.goal}.`,
    intro: `Premier jeu. Faites glisser les blocs : deux pareils fusionnent. Atteignez ${CFG.fusion.goal} et je vous présente Xavier.`,
    to: '/a-propos', page: 'À propos', pageIcon: 'busts', anchor: 'objets', anchorLabel: 'Voir ses objets',
    arrive: 'Voici Xavier. Ingénieur Centrale, data scientist en R&D chez EDF Renouvelables, puis consultant en stratégie énergie depuis 2022. Plus bas, neuf objets racontent le reste : touchez-en un.',
    visit: 'Bonjour, je suis Bola. Je vous présente Xavier en cinq pages. Ingénieur Centrale, data scientist en R&D chez EDF Renouvelables, puis consultant en stratégie énergie depuis 2022. Plus bas, neuf objets racontent le reste.',
  },
  {
    id: 'fioles', name: 'Fioles', icon: 'gear', endless: false,
    rule: 'Triez les couleurs, une seule par fiole.',
    intro: 'Deuxième jeu. Touchez une fiole, puis celle où verser. Une couleur ne se verse que sur la même couleur, ou dans une fiole vide.',
    to: '/projets/enedis-veille-mobilite', page: 'Électrifier une flotte', pageIcon: 'bolt', anchor: 'demo', anchorLabel: 'Ouvrir la démo',
    arrive: 'Trier, combiner, ne rien perdre en route : c’est ce projet. Trois ans de recherche pour Enedis et plus de 60 expérimentations analysées, pour passer une flotte à l’électrique sans retarder une seule intervention.',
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
    id: 'traversee', name: 'Traversée', icon: 'frog', endless: false,
    rule: 'Aidez la grenouille à traverser la route.',
    intro: 'Quatrième jeu. Touchez l’écran n’importe où : la grenouille saute vers l’avant. Évitez voitures, vélos et trains, sautez sur les rondins et les nénuphars. Un faux pas, et elle repart du début.',
    to: '/articles/impact-energie-vivant', page: 'L’énergie et le vivant', pageIcon: 'seedling',
    arrive: 'Routes, lignes, barrages : le vivant traverse nos infrastructures tous les jours. Dans cet article, Xavier passe chaque filière en revue, son impact sur la biodiversité et les mesures qui marchent.',
    visit: 'Il écrit, aussi. Cet article passe en revue chaque filière d’énergie, son impact sur la biodiversité et les mesures qui marchent. Six minutes de lecture.',
  },
  {
    id: 'mot', name: 'Le mot', icon: 'speech', endless: false,
    rule: 'Trouvez le mot de 5 lettres.',
    intro: 'Dernier jeu. Trouvez le mot de 5 lettres en 6 essais. Vert : bonne lettre, bonne place. Jaune : bonne lettre, mauvaise place.',
    to: '/contact', page: 'Contact', pageIcon: 'handshake',
    arrive: 'Tour terminé, bravo ! Il reste le plus simple : écrire à Xavier. Un poste, une mission ou une simple question, il répond sous 48 h.',
    visit: 'Fin de la visite. Un poste, une mission ou une simple question : écrivez-lui ici, il répond sous 48 h.',
  },
]
