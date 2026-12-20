// ────────────────────────────────────────────────────────────────
//  Emojis Fluent de Microsoft (licence MIT, github.com/microsoft/
//  fluentui-emoji), servis par jsDelivr : rien n'est copié dans le
//  dépôt. Deux usages seulement sur tout le site (règle des 95/5) :
//  l'accueil de la page Contact et l'état vide de la recherche.
// ────────────────────────────────────────────────────────────────

const BASE = 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/'
const SRC = {
  wave: 'Waving%20hand/Default/3D/waving_hand_3d_default.png',
  search: 'Magnifying%20glass%20tilted%20left/3D/magnifying_glass_tilted_left_3d.png',
}

export function Fluent({ name, size = 40, className = '' }: { name: keyof typeof SRC; size?: number; className?: string }) {
  return <img className={`fluent ${className}`.trim()} src={BASE + SRC[name]} width={size} height={size} alt="" loading="lazy" decoding="async" draggable={false} />
}
