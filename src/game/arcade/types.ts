export type Mood = 'idle' | 'happy' | 'playful' | 'thinking' | 'laughing' | 'confused' | 'curious' | 'excited' | 'proud' | 'approving' | 'shy'
export type Gesture = 'nod' | 'bounce' | 'spin'

/** Ce que l'arcade donne à chaque duel : faire parler Strobi, et annoncer la fin de partie. */
export type DuelProps = {
  say: (text: string, mood?: Mood, gesture?: Gesture) => void
  end: (won: boolean) => void
}
