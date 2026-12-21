import { useEffect, useMemo, useRef, useState } from 'react'
import type { GameProps } from './types'
import { CFG } from './config'

// Nuance : une case a une teinte un peu plus claire ou plus sombre. La trouver fait passer
// au niveau suivant : grille plus grande, écart plus fin. Une erreur coûte quelques secondes.
// Jeu infini : dépasser le niveau cible débloque la page, la partie continue jusqu'au chrono.

const { goalLevel, seconds, penalty, startDelta, minDelta, stepDelta, maxGrid } = CFG.nuance

function level(l: number) {
  const n = Math.min(maxGrid, l + 1)
  const d = Math.max(minDelta, startDelta - (l - 1) * stepDelta)
  const h = Math.floor(Math.random() * 360)
  const base = 48 + Math.random() * 14
  const odd = Math.floor(Math.random() * n * n)
  const sign = base > 54 ? -1 : 1
  return { n, odd, color: `hsl(${h} 62% ${base}%)`, oddColor: `hsl(${h} 62% ${base + sign * d}%)` }
}

export default function Nuance({ say, end, unlock }: GameProps) {
  const [lvl, setLvl] = useState(1)
  const [left, setLeft] = useState(seconds)
  const [miss, setMiss] = useState<number | null>(null)
  const L = useMemo(() => level(lvl), [lvl])
  const over = useRef(false)
  const reached = useRef(false)

  // Le chrono : une échéance, qu'une erreur rapproche.
  const deadline = useRef(performance.now() + seconds * 1000)
  const lvlRef = useRef(lvl)
  lvlRef.current = lvl
  useEffect(() => {
    const id = window.setInterval(() => {
      if (over.current) return
      const rest = (deadline.current - performance.now()) / 1000
      setLeft(Math.max(0, rest))
      if (rest <= 0) {
        over.current = true
        say(reached.current ? `Temps écoulé. Niveau ${lvlRef.current}, bel œil !` : 'Temps écoulé. On recommence ?', reached.current ? 'proud' : 'confused')
        window.setTimeout(() => end(reached.current), 1100)
      }
    }, 100)
    return () => window.clearInterval(id)
  }, [say, end])

  const tap = (i: number) => {
    if (over.current) return
    if (i !== L.odd) {
      deadline.current -= penalty * 1000
      setMiss(i)
      window.setTimeout(() => setMiss(null), 300)
      return
    }
    const next = lvl + 1
    if (next > goalLevel && !reached.current) {
      reached.current = true
      unlock()
      say(`Niveau ${goalLevel} dépassé ! La page est débloquée. Vous pouvez continuer.`, 'excited', 'spin')
    } else if (next === goalLevel) say('Encore un niveau et c’est gagné.', 'happy', 'bounce')
    setLvl(next)
  }

  return (
    <div className="nu">
      <div className="duel__score">
        <div className="duel__bar" style={{ ['--p' as string]: left / seconds }}><span /></div>
        <p className="mono">Niveau <b>{lvl}</b>{lvl <= goalLevel ? ` / ${goalLevel}` : ''} · {Math.ceil(left)} s</p>
      </div>
      <div className="nu__grid" style={{ ['--n' as string]: L.n }} role="group" aria-label={`Grille de ${L.n} par ${L.n}`}>
        {Array.from({ length: L.n * L.n }, (_, i) => (
          <button key={`${lvl}-${i}`} type="button" className={`nu__c${miss === i ? ' is-miss' : ''}`} style={{ background: i === L.odd ? L.oddColor : L.color }}
            onClick={() => tap(i)} aria-label={`Case ${i + 1}`} />
        ))}
      </div>
    </div>
  )
}
