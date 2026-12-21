// ────────────────────────────────────────────────────────────────
//  Emojis Fluent de Microsoft (licence MIT, github.com/microsoft/
//  fluentui-emoji), servis par jsDelivr : rien n'est copié dans le
//  dépôt. Le style 3D reste rare (accueil de Contact, recherche vide) ;
//  le style plat sert d'icônes sur l'accueil (livrables, ressources,
//  mini-jeux).
// ────────────────────────────────────────────────────────────────

const BASE = 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/'
const SRC = {
  wave: 'Waving%20hand/Default/3D/waving_hand_3d_default.png',
  search: 'Magnifying%20glass%20tilted%20left/3D/magnifying_glass_tilted_left_3d.png',
}

export function Fluent({ name, size = 40, className = '' }: { name: keyof typeof SRC; size?: number; className?: string }) {
  return <img className={`fluent ${className}`.trim()} src={BASE + SRC[name]} width={size} height={size} alt="" loading="lazy" decoding="async" draggable={false} />
}

/** Nom affiché dans le dépôt Fluent → nom de fichier. Chaque adresse a été vérifiée. */
const FLAT = {
  palette: 'Artist palette', chart: 'Bar chart', crystal: 'Crystal ball', pencil: 'Pencil', stethoscope: 'Stethoscope',
  speech: 'Speech balloon', seedling: 'Seedling', bolt: 'High voltage', question: 'Red question mark', globe: 'Globe showing europe-africa',
  pin: 'Round pushpin', clipboard: 'Clipboard', page: 'Page facing up', rising: 'Chart increasing', cap: 'Graduation cap',
  game: 'Video game', joystick: 'Joystick', trophy: 'Trophy', die: 'Game die', puzzle: 'Puzzle piece', busts: 'Busts in silhouette',
  handshake: 'Handshake', memo: 'Memo', gear: 'Gear', brain: 'Brain', briefcase: 'Briefcase', rocket: 'Rocket', bulb: 'Light bulb',
  hedgehog: 'Hedgehog', frog: 'Frog', rabbit: 'Rabbit face', car: 'Automobile', truck: 'Delivery truck', bus: 'Bus', clover: 'Four leaf clover', herb: 'Herb',
  testtube: 'Test tube', party: 'Party popper', envelope: 'Envelope', sparkles: 'Sparkles',
} as const
export type FlatName = keyof typeof FLAT
const flatSrc = (n: FlatName) => `${BASE}${encodeURIComponent(FLAT[n])}/Flat/${FLAT[n].toLowerCase().replace(/ /g, '_')}_flat.svg`

/** Icône plate en couleur, décorative. */
export function Flat({ name, size = 24, className = '' }: { name: FlatName; size?: number; className?: string }) {
  return <img className={`fluent flat ${className}`.trim()} src={flatSrc(name)} width={size} height={size} alt="" loading="lazy" decoding="async" draggable={false} />
}
