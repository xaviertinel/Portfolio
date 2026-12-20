import { useEffect, useMemo, useState } from 'react'
import type { DuelProps } from './types'

// Coup de vent : demain, plus ou moins de vent qu'aujourd'hui ?
// Série fictive à retour vers la moyenne (un processus AR(1)) : qui le remarque bat
// le « modèle » de Strobi, qui se contente de prolonger la tendance de la veille.

const ROUNDS = 8, MU = 24, PHI = 0.5, SD = 8
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random())

function series(n: number) {
  const v = [MU + gauss() * SD]
  for (let i = 1; i < n; i++) {
    let x = MU + PHI * (v[i - 1] - MU) + gauss() * SD
    if (Math.abs(x - v[i - 1]) < 1.5) x += x >= v[i - 1] ? 2 : -2
    v.push(Math.max(3, Math.min(70, x)))
  }
  return v.map((x) => Math.round(x))
}

const W = 300, H = 150
export default function Gust({ say, end }: DuelProps) {
  const v = useMemo(() => series(5 + ROUNDS), [])
  const [t, setT] = useState(4) // indice d'« aujourd'hui »
  const [me, setMe] = useState(0)
  const [bot, setBot] = useState(0)
  const [last, setLast] = useState<{ mine: boolean; his: boolean } | null>(null)
  const round = t - 4

  useEffect(() => { say('Demain, plus ou moins de vent ? Mon modèle suit la tendance de la veille. Le vôtre ?', 'playful') }, [say])

  const shown = v.slice(0, t + 1)
  const lo = 0, hi = Math.max(60, ...v)
  const x = (i: number) => 14 + (i / (5 + ROUNDS - 1)) * (W - 28)
  const y = (val: number) => H - 12 - ((val - lo) / (hi - lo)) * (H - 24)

  const guess = (up: boolean) => {
    if (last || round >= ROUNDS) return
    const real = v[t + 1] > v[t]
    const botUp = v[t] >= v[t - 1]
    const mine = up === real, his = botUp === real
    const m2 = me + +mine, b2 = bot + +his
    setMe(m2); setBot(b2); setLast({ mine, his })
    say(mine ? (his ? 'On l’avait vu tous les deux.' : 'Bien vu, je me suis trompé.') : his ? 'Raté ! Moi je l’avais.' : 'Personne ne l’a vu venir.', mine ? (his ? 'happy' : 'confused') : 'laughing')
    window.setTimeout(() => {
      setLast(null)
      if (round + 1 >= ROUNDS) {
        const won = m2 >= b2
        say(won ? `${m2} contre ${b2}. Votre intuition bat mon modèle.` : `${m2} contre ${b2}. Indice : le vent revient vers sa moyenne.`, won ? 'confused' : 'laughing')
        window.setTimeout(() => end(won), 1300)
      }
      setT((k) => k + 1)
    }, 1100)
  }

  const path = shown.map((val, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(val).toFixed(1)}`).join(' ')
  return (
    <div className="gust">
      <div className="duel__vs">
        <span>Vous <b>{me}</b></span>
        <span className="mono">Jour {Math.min(round + 1, ROUNDS)} / {ROUNDS}</span>
        <span><b>{bot}</b> Strobi</span>
      </div>
      <svg className="gust__plot" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Vent des derniers jours, aujourd'hui ${v[t]} km/h`}>
        <line x1={0} x2={W} y1={y(MU)} y2={y(MU)} className="gust__mu" />
        <text x={W - 4} y={y(MU) - 4} textAnchor="end" className="gust__mul">moyenne</text>
        <path d={path} className="gust__line" />
        {shown.map((val, i) => <circle key={i} cx={x(i)} cy={y(val)} r={i === t ? 5 : 3} className={i === t ? 'gust__now' : 'gust__dot'} />)}
        {last && <circle cx={x(t + 1)} cy={y(v[t + 1])} r={5} className="gust__next" />}
      </svg>
      <p className="gust__today">Aujourd’hui <b>{v[t]} km/h</b>{last && <> · demain <b>{v[t + 1]} km/h</b></>}</p>
      <div className="gust__btns">
        <button type="button" className={`gust__b${last ? (v[t + 1] < v[t] ? ' is-right' : ' is-wrong') : ''}`} onClick={() => guess(false)} disabled={!!last}>↓ Moins de vent</button>
        <button type="button" className={`gust__b${last ? (v[t + 1] > v[t] ? ' is-right' : ' is-wrong') : ''}`} onClick={() => guess(true)} disabled={!!last}>↑ Plus de vent</button>
      </div>
      <p className="duel__note mono">Données fictives</p>
    </div>
  )
}
