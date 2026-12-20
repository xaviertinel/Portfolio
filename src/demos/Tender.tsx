import { useState } from 'react'
import { Icon, type IconName } from '../components/Icon'
import { fmt } from '../lib/util'

// ────────────────────────────────────────────────────────────────
//  Choisir un logiciel par appel d'offres : trois offres fictives,
//  quatre critères. On règle l'importance de chaque critère et le
//  podium se recompose. Le geste du dépouillement d'une consultation.
// ────────────────────────────────────────────────────────────────

type Crit = 'prix' | 'fonc' | 'tech' | 'delai'
const CRITS: { id: Crit; name: string; icon: IconName }[] = [
  { id: 'prix', name: 'Prix', icon: 'euro' },
  { id: 'fonc', name: 'Fonctionnalités', icon: 'checks' },
  { id: 'tech', name: 'Technique et sécurité', icon: 'shield' },
  { id: 'delai', name: 'Délai de mise en service', icon: 'timer' },
]
type Offer = { id: string; name: string; who: string; color: string; note: Record<Crit, number>; facts: Record<Crit, string> }
const OFFERS: Offer[] = [
  { id: 'A', name: 'Offre A', who: 'Éditeur leader', color: '#2f6fd6', note: { prix: 4, fonc: 9, tech: 8, delai: 5 }, facts: { prix: '1,9 M€', fonc: '95 % des besoins', tech: 'hébergement certifié', delai: '14 mois' } },
  { id: 'B', name: 'Offre B', who: 'La moins chère', color: '#d8892b', note: { prix: 10, fonc: 4, tech: 5, delai: 9 }, facts: { prix: '1,2 M€', fonc: '60 % des besoins', tech: 'sécurité à compléter', delai: '8 mois' } },
  { id: 'C', name: 'Offre C', who: 'Intégrateur', color: '#138a43', note: { prix: 7, fonc: 7, tech: 9, delai: 7 }, facts: { prix: '1,5 M€', fonc: '80 % des besoins', tech: 'meilleure note sécurité', delai: '11 mois' } },
]
const LEVELS = [{ v: 1, l: 'Peu' }, { v: 2, l: 'Moyen' }, { v: 3, l: 'Beaucoup' }]

function why(w: Record<Crit, number>, winner: Offer) {
  const top = CRITS.filter((c) => w[c.id] === 3).map((c) => c.id)
  if (winner.id === 'B') return 'Le prix pèse lourd, alors l’offre la moins chère l’emporte, même si elle ne couvre que 60 % des besoins. Les 40 % manquants coûteront plus tard, en développements ou en contournements.'
  if (winner.id === 'A') return 'Quand la couverture fonctionnelle domine, l’éditeur le plus complet gagne, malgré un prix et un délai plus élevés.'
  if (top.length === 0 || top.length >= 3) return 'Avec des poids équilibrés, l’offre sans point faible l’emporte : aucune note n’est mauvaise.'
  return 'L’offre la plus régulière l’emporte : jamais la meilleure partout, jamais mauvaise nulle part.'
}

export default function Tender() {
  const [w, setW] = useState<Record<Crit, number>>({ prix: 2, fonc: 2, tech: 2, delai: 2 })
  const tot = CRITS.reduce((a, c) => a + w[c.id], 0)
  const scored = OFFERS.map((o) => ({ o, s: CRITS.reduce((a, c) => a + w[c.id] * o.note[c.id], 0) / tot })).sort((a, b) => b.s - a.s)
  const rank = Object.fromEntries(scored.map((x, i) => [x.o.id, i]))
  const winner = scored[0].o
  const close = scored[0].s - scored[1].s < 0.25

  return (
    <div className="demo td">
      <p className="mono td__k">Consultation fictive · logiciel de gestion des abonnés</p>
      <h3 className="td__q">Qu’est-ce qui compte le plus pour vous ?</h3>

      <div className="td__crits">
        {CRITS.map((c) => (
          <div key={c.id} className="td__crit">
            <span className="td__cn"><Icon name={c.icon} size={16} /> {c.name}</span>
            <span className="td__pct mono">{fmt((w[c.id] / tot) * 100)} %</span>
            <div className="td__seg" role="radiogroup" aria-label={`Importance : ${c.name}`}>
              {LEVELS.map((l) => <button key={l.v} type="button" role="radio" aria-checked={w[c.id] === l.v} onClick={() => setW((o) => ({ ...o, [c.id]: l.v }))}>{l.l}</button>)}
            </div>
          </div>
        ))}
      </div>

      <div className="td__podium" aria-live="polite">
        {OFFERS.map((o) => {
          const i = rank[o.id], s = scored[i].s
          return (
            <div key={o.id} className={`td__step${i === 0 ? ' is-win' : ''}`} style={{ order: [1, 0, 2][i], ['--c' as string]: o.color, ['--h' as string]: `${Math.max(0.18, (s - 4) / 5)}` }}>
              <span className="td__medal">{i + 1}</span>
              <b>{o.name}</b>
              <small>{o.who}</small>
              <span className="td__block"><em className="mono">{fmt(s, 1)} / 10</em></span>
            </div>
          )
        })}
      </div>

      <p className="td__why"><b style={{ color: winner.color }}>{winner.name} l’emporte{close ? ' de justesse' : ''}.</b> {why(w, winner)}</p>

      <details className="td__table">
        <summary>Voir les offres en détail</summary>
        <table>
          <thead><tr><th /> {OFFERS.map((o) => <th key={o.id} style={{ color: o.color }}>{o.id}</th>)}</tr></thead>
          <tbody>{CRITS.map((c) => <tr key={c.id}><th>{c.name}</th>{OFFERS.map((o) => <td key={o.id}><b>{o.note[c.id]}</b><small>{o.facts[c.id]}</small></td>)}</tr>)}</tbody>
        </table>
      </details>
      <p className="td__rule">Dans un marché public, les poids sont fixés <b>avant</b> d’ouvrir les offres et annoncés aux candidats : sinon, on peut faire gagner qui l’on veut. Vous venez de le vérifier.</p>
      <p className="td__note mono">Offres et notes fictives</p>
    </div>
  )
}
