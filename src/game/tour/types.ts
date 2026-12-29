import type { Gesture, Mood } from '../arcade/types'

/** Ce que le tour donne à chaque jeu. */
export type GameProps = {
  /** Faire parler Bola. */
  say: (text: string, mood?: Mood, gesture?: Gesture) => void
  /** Fin de partie : objectif atteint ou non. */
  end: (won: boolean) => void
  /** Jeux infinis : palier atteint, la page est débloquée sans couper la partie. */
  unlock: () => void
  /** Visite guidée : passer ce jeu après un échec. */
  skip?: () => void
}
