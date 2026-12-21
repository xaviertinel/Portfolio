// Le lapin de la Traversée, en pixels. On dessine la moitié gauche, la droite est son reflet.
// Une lettre = une couleur, un point = vide.
const mirror = (half: string[]) => half.map((r) => r + [...r].reverse().join(''))

export const BUNNY_PAL: Record<string, string> = { o: '#33283a', w: '#ffffff', s: '#e8e2f0', p: '#ffb0c4', k: '#1e1a22', n: '#ff7898', h: '#ffffff', P: '#ff9fb8' }

/** De face : l'icône du menu. Oreilles longues et serrées, yeux en grains, joues roses. */
export const BUNNY_FACE = mirror([
  '......oo..', '.....owwo.', '.....owpo.', '.....owpo.', '.....owpo.', '.....owpo.', '.....owpo.', '....oowwoo',
  '...owwwwww', '..owwwwwww', '.owwwwwwww', '.owwkwwwww', '.owwkwwwww', '.owppwwwwn', '.owwwwwwwk', '..owwwwwww',
  '..owwowwww', '..owwowwww', '...ooooooo',
])

/** De dos : le lapin pendant la partie. Gros pompon, coussinets roses. */
export const BUNNY_BACK = mirror([
  '......oo..', '.....owwo.', '.....owso.', '.....owso.', '.....owso.', '.....owso.', '.....owwo.', '....oowwoo',
  '...owwwwww', '..owwwwwww', '..owwwwwww', '...owwwwww', '..owwwwwww', '.owwwwwwww', '.owswwwwoo', '.owsswwohh',
  '.owsswwohh', '..oooooooo', '..oPPo..oo', '..oooo....',
])

/** De dos, en petit : le lapin tel qu'il tient dans une case du jeu (14 × 15). */
export const BUNNY_SMALL = mirror([
  '....oo.', '...owwo', '...owso', '...owso', '...owwo', '..owwww', '.owwwww', '.owwwww',
  '..owwww', '.owwwww', 'owswwww', 'owsswoo', 'owsswoh', '.oooooo', '.oPPo..',
])
