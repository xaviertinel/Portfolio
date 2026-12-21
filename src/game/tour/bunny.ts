// Le lapin de la Traversée, sans contour : l'icône du menu (la tête, de face)
// et le personnage de la partie (de dos, oreilles pointues). Une lettre = une couleur.

export const BUNNY_PAL: Record<string, string> = { w: '#ffffff', s: '#e6e0ee', t: '#d3cbe0', p: '#ffb0c4', k: '#1e1a22', n: '#ff7898' }

/** De face, pour l'icône du menu (16 × 13). */
export const BUNNY_FACE = [
  '....www..www....',
  '....wpw..wpw....',
  '....wpw..wpw....',
  '....wpw..wpw....',
  '....wwwwwwww....',
  '..wwwwwwwwwwww..',
  '.wwwwwwwwwwwwww.',
  '.wwwkwwwwwwkwww.',
  '.wwwkwwwwwwkwww.',
  '.wwpwwwnnwwwpww.',
  '.wwwwwwwwwwwwsw.',
  '..wswwwwwwwssw..',
  '...ssssssssss...',
]

/** De dos, tel qu'il saute dans le jeu (12 × 20). */
export const BUNNY_SMALL = [
  '.....w.w....', '....ww.ww...', '....ww.ww...', '...wsw.wsw..', '...wsw.wsw..', '...wsw.wsw..', '...wswwwsw..',
  '..wwwwwwww..', '.wwwwwwwwww.', '.wwwwwwwwww.', '.swwwwwwwws.', '..wwwwwwww..', '.wswwwwwwsw.', 'wwwsssssswww',
  'wwwwwwwwwwww', 'wwwwttttwwww', 'swwttwwttwws', '.sstwwwwtss.', '...tswwst...', '.....ss.....',
]
