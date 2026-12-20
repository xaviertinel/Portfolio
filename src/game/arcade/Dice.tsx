import { useEffect, useRef, useState } from 'react'
import type { DuelProps } from './types'

// Stop ou encore : lancez le dé autant de fois que vous voulez, les points du tour
// s'additionnent. Un 1 efface le tour. Premier à 40.

const GOAL = 40
const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }

function Die({ n, roll }: { n: number; roll: number }) {
  return (
    <span key={roll} className={`die${n === 1 ? ' is-one' : ''}`} aria-label={`Dé : ${n}`}>
      {Array.from({ length: 9 }, (_, i) => <span key={i} className={PIPS[n].includes(i) ? 'die__pip' : ''} />)}
    </span>
  )
}

export default function Dice({ say, end }: DuelProps) {
  const [score, setScore] = useState<[number, number]>([0, 0])
  const [turn, setTurn] = useState<0 | 1>(0)
  const [pot, setPot] = useState(0)
  const [die, setDie] = useState({ n: 5, roll: 0 })
  const lock = useRef(false)
  const timers = useRef<number[]>([])
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  useEffect(() => { say('Chaque lancer s’ajoute au tour. Un 1 efface tout. À vous de savoir vous arrêter.', 'playful') }, [say])

  const finish = (s: [number, number]) => {
    if (s[0] >= GOAL) { lock.current = true; say('Vous savez vous arrêter au bon moment…', 'confused'); later(() => end(true), 1100); return true }
    if (s[1] >= GOAL) { lock.current = true; say('Quarante ! La chance sourit aux audacieux.', 'laughing', 'spin'); later(() => end(false), 1200); return true }
    return false
  }

  // Strobi joue : il s'arrête à 15 points de tour, ou plus tôt s'il peut gagner.
  const botTurn = (s: [number, number], acc = 0) => {
    later(() => {
      const n = 1 + Math.floor(Math.random() * 6)
      setDie((d) => ({ n, roll: d.roll + 1 }))
      if (n === 1) {
        setPot(0); say('Un 1… raté.', 'confused')
        later(() => { setTurn(0); lock.current = false; say('À vous.', 'playful') }, 900)
        return
      }
      const a = acc + n
      setPot(a)
      if (s[1] + a >= GOAL || a >= 15) {
        const ns: [number, number] = [s[0], s[1] + a]
        later(() => {
          setScore(ns); setPot(0)
          if (finish(ns)) return
          say(`Je garde ${a}.`, 'proud')
          later(() => { setTurn(0); lock.current = false }, 700)
        }, 600)
      } else botTurn(s, a)
    }, 750)
  }

  const roll = () => {
    if (lock.current || turn !== 0) return
    const n = 1 + Math.floor(Math.random() * 6)
    setDie((d) => ({ n, roll: d.roll + 1 }))
    if (n === 1) {
      lock.current = true
      setPot(0); say('Un 1 ! Votre tour s’envole.', 'laughing')
      later(() => { setTurn(1); say('Mon tour.', 'thinking'); botTurn(score) }, 900)
      return
    }
    setPot((p) => p + n)
    if (pot + n >= 15) say('Ça commence à faire beaucoup…', 'curious')
  }
  const hold = () => {
    if (lock.current || turn !== 0 || !pot) return
    lock.current = true
    const ns: [number, number] = [score[0] + pot, score[1]]
    setScore(ns); setPot(0)
    if (finish(ns)) return
    say('Sage décision. Mon tour.', 'thinking')
    later(() => { setTurn(1); botTurn(ns) }, 600)
  }

  return (
    <div className="dice">
      <div className="dice__scores">
        {(['Vous', 'Strobi'] as const).map((who, i) => (
          <div key={who} className={`dice__side${turn === i ? ' is-turn' : ''}`}>
            <span className="mono">{who}</span>
            <b>{score[i]}</b>
            <span className="duel__bar" style={{ ['--p' as string]: Math.min(1, score[i] / GOAL) }}><span /></span>
          </div>
        ))}
      </div>
      <div className="dice__table">
        <Die n={die.n} roll={die.roll} />
        <p className="dice__pot">Tour en cours <b>{pot}</b></p>
      </div>
      <div className="dice__btns">
        <button type="button" className="btn btn--ink" onClick={roll} disabled={turn !== 0}>Lancer</button>
        <button type="button" className="btn btn--line" onClick={hold} disabled={turn !== 0 || !pot}>Garder {pot > 0 ? `+${pot}` : ''}</button>
      </div>
      <p className="duel__note mono">Premier à {GOAL} points</p>
    </div>
  )
}
