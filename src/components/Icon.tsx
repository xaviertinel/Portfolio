import { Minus,
  DownloadSimple, Megaphone, Robot, Trophy, Coins, ArrowClockwise, ArrowCounterClockwise, ArrowRight, Atom, Bicycle, Books, Brain, Bread, Briefcase, CalendarBlank, Camera, Car, ChartBar,
  ChartScatter, ChatCircle, Check, Clock, Copy, CurrencyEur, CurrencyGbp, Database, DeviceMobile, DiceFive, DotsSixVertical, Eraser,
  Eye, Factory, FileText, Flame, Globe, Heart, Highlighter, House, Image, Info, Leaf, Lightning, LinkSimple, Lock, LockOpen, MagnifyingGlass,
  MapPin, Package, Palette, PenNib, PencilSimple, Phone, Play, Plug, Plugs, Plus, Rainbow, Recycle, Scan, ShareNetwork, ShieldCheck,
  ShoppingCart, Shovel, Shower, SolarPanel, Sparkle, SquaresFour, Stack, Star, Sticker, Sun, Swatches, Target, Television, TextT, Toolbox,
  Train, TrendUp, User, Warning, WashingMachine, Wind, Wrench, X, EnvelopeSimple,
  UsersThree, ChartLine, Calculator, AirplaneTilt, ListChecks, GameController, Code, Broom, Flask, Scales, PresentationChart,
  Function, Ghost, BookOpen, Lightbulb, Planet, Sword, PaperPlaneTilt, Feather, TreeStructure, Timer, Gauge, Handshake, Microphone, Stop, Cloud, CloudRain, Snowflake, Drop,
  type Icon as PhosphorIcon,
} from '@phosphor-icons/react'

// ────────────────────────────────────────────────────────────────
//  Système d'icônes : Phosphor (licence MIT), une seule source.
//  Règles : `light` dans la navigation et le texte courant,
//  `duotone` sur les cartes et les éléments clés, `regular` pour les
//  petites icônes de démo. Tailles de 18 à 24 px, couleur héritée
//  (currentColor), toujours décoratives sauf `title`.
//  Seules ces trois graisses partent en ligne, plus `bold` et `fill`
//  pour les icônes de HEAVY : vite.config.ts retire les autres.
// ────────────────────────────────────────────────────────────────

const MAP = {
  download: DownloadSimple, loud: Megaphone, robot: Robot, screen: DeviceMobile, minus: Minus, trophy: Trophy, coins: Coins,
  home: House, grid: SquaresFour, user: User, case: Briefcase, target: Target, tools: Toolbox, doc: FileText, books: Books,
  pen: PenNib, mail: EnvelopeSimple, db: Database, trend: TrendUp, scatter: ChartScatter, bars: ChartBar, leaf: Leaf, dice: DiceFive,
  lock: Lock, unlock: LockOpen, shield: ShieldCheck, box: Package, globe: Globe, cal: CalendarBlank, clock: Clock, chat: ChatCircle,
  phone: Phone, copy: Copy, close: X, plus: Plus, shades: Swatches, heart: Heart, drag: DotsSixVertical, info: Info, eye: Eye,
  share: ShareNetwork, undo: ArrowCounterClockwise, redo: ArrowClockwise, camera: Camera, spark: Sparkle, sparkles: Sparkle,
  search: MagnifyingGlass, bolt: Lightning, palette: Palette, brain: Brain, check: Check, warn: Warning, pin: MapPin, euro: CurrencyEur,
  cart: ShoppingCart, photo: Image, scan: Scan, link: LinkSimple, arrow: ArrowRight, play: Play, layers: Stack, pound: CurrencyGbp,
  flame: Flame, cable: Plugs, shovel: Shovel, plug: Plug, wrench: Wrench, factory: Factory, recycle: Recycle, train: Train, car: Car,
  sun: Sun, star: Star,
  // objets du comparateur d'énergie et outils du livre d'or
  mobile: DeviceMobile, bike: Bicycle, tv: Television, bread: Bread, washer: WashingMachine, shower: Shower, solar: SolarPanel,
  wind: Wind, atom: Atom, pencil: PencilSimple, marker: Highlighter, rainbow: Rainbow, eraser: Eraser, text: TextT, sticker: Sticker,
  // compétences des projets, dictée
  team: UsersThree, line: ChartLine, calc: Calculator, plane: AirplaneTilt, checks: ListChecks, game: GameController, code: Code,
  broom: Broom, flask: Flask, scales: Scales, slides: PresentationChart, fx: Function, tree: TreeStructure, timer: Timer, gauge: Gauge,
  deal: Handshake, mic: Microphone, stop: Stop,
  // météo de l'arcade
  cloud: Cloud, rain: CloudRain, snow: Snowflake, drop: Drop,
  // rayons de la bibliothèque
  planet: Planet, ghost: Ghost, idea: Lightbulb, book: BookOpen, sword: Sword, send: PaperPlaneTilt, feather: Feather,
} satisfies Record<string, PhosphorIcon>

export type IconName = keyof typeof MAP
export const ICONS = Object.keys(MAP) as IconName[]

/** Icônes qui ont aussi une version grasse ou pleine. Même liste dans vite.config.ts. */
type Heavy = 'arrow' | 'check' | 'mic' | 'stop' | 'play' | 'send' | 'feather' | 'ghost' | 'idea' | 'book' | 'sword'
type Common = { size?: number; className?: string; title?: string }
type Props = Common & ({ name: IconName; weight?: 'light' | 'regular' | 'duotone' } | { name: Heavy; weight?: 'bold' | 'fill' | 'light' | 'regular' | 'duotone' })

export function Icon({ name, size = 20, weight = 'light', className = '', title }: Props) {
  const C = MAP[name]
  return (
    <C size={size} weight={weight} className={`ico ${className}`.trim()}
      {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })} />
  )
}
