// ────────────────────────────────────────────────────────────────
//  Icônes en couleur de Microsoft (licence MIT), gardées dans le dépôt :
//  Fluent Emoji en relief et à plat, et Fluent « en couleur » (Vivid).
// ────────────────────────────────────────────────────────────────

const byName = (m: Record<string, string>) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k.split('/').pop()!.replace(/\.\w+$/, ''), v]))
const RELIEF = byName(import.meta.glob('../assets/emoji3d/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>)
const PLAT = byName(import.meta.glob('../assets/emoji/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>)
const COULEUR = byName(import.meta.glob('../assets/vivid/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>)

export type FluentName = 'wave' | 'search' | 'package' | 'battery' | 'bus' | 'taxi' | 'plug'
export type FlatName = 'palette' | 'chart' | 'crystal' | 'pencil' | 'stethoscope' | 'speech' | 'seedling' | 'bolt' | 'question' | 'globe' | 'pin' | 'clipboard' | 'page' | 'rising' | 'cap' | 'game' | 'joystick' | 'trophy' | 'die' | 'puzzle' | 'busts' | 'handshake' | 'memo' | 'gear' | 'brain' | 'briefcase' | 'rocket' | 'bulb' | 'hedgehog' | 'frog' | 'rabbit' | 'car' | 'truck' | 'bus' | 'clover' | 'herb' | 'testtube' | 'party' | 'envelope' | 'sparkles'
export type VividName = 'people' | 'trend' | 'idea'

type P<N> = { name: N; size?: number; className?: string }
const img = (src: string, size: number, cls: string) => <img className={cls.trim()} src={src} width={size} height={size} alt="" loading="lazy" decoding="async" draggable={false} />

/** Emoji en relief. */
export const Fluent = ({ name, size = 40, className = '' }: P<FluentName>) => img(RELIEF[name], size, `fluent ${className}`)
/** Icône plate en couleur, décorative. */
export const Flat = ({ name, size = 24, className = '' }: P<FlatName>) => img(PLAT[name], size, `fluent flat ${className}`)
/** Icône Fluent en couleur, pour les grandes tailles. */
export const Vivid = ({ name, size = 64, className = '' }: P<VividName>) => img(COULEUR[name], size, `fluent ${className}`)
