import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon, type IconName } from '../../components/Icon'
import type { DuelProps } from './types'

// Tri par trois : des tuiles empilées sur trois étages. Touchez une tuile libre,
// elle descend dans la réserve. Trois identiques s'effacent. La réserve a sept
// places : si elle déborde, c'est perdu. Videz le plateau pour gagner.

const KINDS: IconName[] = ['sun', 'wind', 'cloud', 'rain', 'snow', 'bolt']
const SLOTS = 7
type T = { id: number; x: number; y: number; z: number; k: number }

/** Disposition en pyramide : 20 + 12 + 4 = 36 tuiles. */
const LAYOUT: { x: number; y: number; z: number }[] = [
  ...Array.from({ length: 20 }, (_, i) => ({ x: i % 5, y: Math.floor(i / 5), z: 0 })),
  ...Array.from({ length: 12 }, (_, i) => ({ x: 0.5 + (i % 4), y: 0.5 + Math.floor(i / 4), z: 1 })),
  ...Array.from({ length: 4 }, (_, i) => ({ x: 1.5 + (i % 2), y: 1 + Math.floor(i / 2), z: 2 })),
]

const covers = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) =>
  b.z > a.z && Math.abs(b.x - a.x) < 1 && Math.abs(b.y - a.y) < 1
const isFree = (t: T, all: T[]) => !all.some((o) => o !== t && covers(t, o))

/** Distribue les motifs à rebours d'une partie possible : le plateau a toujours une solution. */
function deal(): T[] {
  const tiles: T[] = LAYOUT.map((p, id) => ({ ...p, id, k: -1 }))
  const triples = KINDS.flatMap((_, k) => [k, k]).sort(() => Math.random() - 0.5)
  let left = [...tiles]
  for (const k of triples) {
    for (let n = 0; n < 3; n++) {
      const free = left.filter((t) => isFree(t, left))
      const pick = free[Math.floor(Math.random() * free.length)]
      pick.k = k
      left = left.filter((t) => t !== pick)
    }
  }
  return tiles
}

export default function Tiles({ say, end }: DuelProps) {
  const start = useMemo(deal, [])
  const [board, setBoard] = useState<T[]>(start)
  const [tray, setTray] = useState<T[]>([])
  const [gone, setGone] = useState<number[]>([])
  const over = useRef(false)

  useEffect(() => { say('Touchez une tuile libre. Trois identiques s’effacent. Sept places dans la réserve, pas une de plus.', 'playful') }, [say])

  const tap = (t: T) => {
    if (over.current || !isFree(t, board)) return
    const nb = board.filter((o) => o !== t)
    // La tuile se range à côté de ses semblables, comme dans les jeux du genre.
    const at = tray.map((o) => o.k).lastIndexOf(t.k)
    const nt = at < 0 ? [...tray, t] : [...tray.slice(0, at + 1), t, ...tray.slice(at + 1)]
    setBoard(nb)
    const same = nt.filter((o) => o.k === t.k)
    if (same.length === 3) {
      setTray(nt); setGone(same.map((o) => o.id))
      window.setTimeout(() => {
        setTray((x) => x.filter((o) => o.k !== t.k)); setGone([])
        if (!nb.length) { over.current = true; say('Plateau vide ! Je m’incline.', 'confused'); window.setTimeout(() => end(true), 900) }
      }, 260)
      if (nb.length > 6 && Math.random() < 0.35) say(['Joli trio.', 'Et de trois !', 'Bien rangé.'][Math.floor(Math.random() * 3)], 'happy')
      return
    }
    setTray(nt)
    if (nt.length >= SLOTS) { over.current = true; say('La réserve déborde ! Revanche ?', 'laughing'); window.setTimeout(() => end(false), 1100) }
    else if (nt.length === SLOTS - 1) say('Attention, plus qu’une place…', 'curious')
  }

  return (
    <div className="tm">
      <div className="duel__score">
        <div className="duel__bar" style={{ ['--p' as string]: 1 - board.length / LAYOUT.length }}><span /></div>
        <p className="mono"><b>{board.length}</b> tuiles restantes</p>
      </div>
      <div className="tm__board" role="group" aria-label="Plateau de tuiles">
        {board.map((t) => {
          const free = isFree(t, board)
          return (
            <button key={t.id} type="button" className={`tm__t k${t.k}${free ? '' : ' is-blocked'}`} onClick={() => tap(t)} disabled={!free}
              style={{ ['--x' as string]: t.x, ['--y' as string]: t.y, zIndex: t.z * 10 + Math.round(t.y * 2) }} aria-label={KINDS[t.k]}>
              <Icon name={KINDS[t.k]} size={24} weight="duotone" />
            </button>
          )
        })}
      </div>
      <div className="tm__tray" aria-label={`Réserve : ${tray.length} sur ${SLOTS}`}>
        {Array.from({ length: SLOTS }, (_, i) => {
          const t = tray[i]
          return (
            <span key={i} className="tm__slot">
              {t && <span key={t.id} className={`tm__t tm__t--in k${t.k}${gone.includes(t.id) ? ' is-gone' : ''}`}><Icon name={KINDS[t.k]} size={20} weight="duotone" /></span>}
            </span>
          )
        })}
      </div>
    </div>
  )
}
