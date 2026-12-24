import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Reveal } from '../components/Motion'
import { reduced } from '../lib/motion'
import { MAP_ROWS, PLACES, TREE, type Node } from './kwhData'

// « Je suis un kilowattheure » : une généalogie qui se déplie,
// à la manière de « I, Pencil » de Leonard E. Read (1958).

const TITLE = 'Je suis un kilowattheure.'

type Flat = { id: string; n: Node; depth: number; parent: string | null }
function flatten(n: Node, depth = 0, parent: string | null = null, id = '0', acc: Flat[] = []) {
  acc.push({ id, n, depth, parent })
  n.e?.forEach((c, i) => flatten(c, depth + 1, id, `${id}.${i}`, acc))
  return acc
}

function Branch({ node, id, open, toggle }: { node: Node; id: string; open: Set<string>; toggle: (id: string) => void }) {
  const isOpen = open.has(id)
  const kids = node.e ?? []
  return (
    <li className={`kt__node${isOpen ? ' is-open' : ''}`}>
      <button type="button" className="kt__btn" aria-expanded={kids.length ? isOpen : undefined} onClick={() => toggle(id)} disabled={!kids.length && isOpen}>
        <span className="kt__sign mono" aria-hidden="true">{kids.length ? (isOpen ? '−' : '+') : '·'}</span>
        <span className="kt__t">{node.t}</span>
        {kids.length > 0 && !isOpen && <span className="kt__n mono">{kids.length}</span>}
      </button>
      {isOpen && (
        <div className="kt__body">
          {node.d.map((p, i) => <p key={i}>{p}</p>)}
          {(node.pays?.length || node.metiers?.length) ? (
            <p className="kt__meta mono">
              {node.pays?.map((p) => <span key={p} className="kt__pays">{p}</span>)}
              {node.metiers?.map((m) => <span key={m} className="kt__metier">{m}</span>)}
            </p>
          ) : null}
          {kids.length > 0 && <ul className="kt__kids">{kids.map((k, i) => <Branch key={k.t} node={k} id={`${id}.${i}`} open={open} toggle={toggle} />)}</ul>}
        </div>
      )}
    </li>
  )
}

function DotMap({ lit }: { lit: string[] }) {
  const COL = MAP_ROWS[0].length, ROW = MAP_ROWS.length, step = 10
  const hot = lit.map((p) => PLACES[p]).filter(Boolean)
  return (
    <svg className="kmap" viewBox={`0 0 ${COL * step} ${ROW * step}`} role="img" aria-label={`Carte : ${lit.length} pays convoqués`}>
      {MAP_ROWS.flatMap((row, y) => [...row].map((c, x) => {
        if (c !== '1') return null
        const on = hot.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r)
        return <circle key={`${x}-${y}`} cx={x * step + 5} cy={y * step + 5} r={on ? 3.4 : 2.2} className={on ? 'is-on' : ''} />
      }))}
    </svg>
  )
}

/** `lit` : l'interrupteur a déjà été basculé dans l'aperçu, le récit s'ouvre lumière allumée. */
export default function Kwh({ lit = false }: { lit?: boolean }) {
  const [on, setOn] = useState(lit)
  const [typed, setTyped] = useState('')
  const [open, setOpen] = useState<Set<string>>(() => new Set(['0']))
  const flat = useMemo(() => flatten(TREE), [])

  useEffect(() => {
    if (!on) return
    if (reduced()) { setTyped(TITLE); return }
    let i = 0
    const t = window.setInterval(() => { i++; setTyped(TITLE.slice(0, i)); if (i >= TITLE.length) window.clearInterval(t) }, 55)
    return () => window.clearInterval(t)
  }, [on])

  const toggle = (id: string) => setOpen((s) => {
    const n = new Set(s)
    if (n.has(id)) { if (id !== '0') [...n].forEach((k) => { if (k === id || k.startsWith(`${id}.`)) n.delete(k) }) } else n.add(id)
    return n
  })
  const visible = flat.filter((f) => open.has(f.id))
  const pays = Array.from(new Set(visible.flatMap((f) => f.n.pays ?? [])))
  const metiers = Array.from(new Set(visible.flatMap((f) => f.n.metiers ?? [])))
  const allPays = new Set(flat.flatMap((f) => f.n.pays ?? [])).size
  const allMet = new Set(flat.flatMap((f) => f.n.metiers ?? [])).size
  const all = open.size >= flat.length
  const now = new Date()

  return (
    <div className={`kwa${on ? ' is-on' : ''}`}>
      {!on && (
        <div className="kwa__dark">
          <p className="mono">Il fait nuit. Il est 21 h 02.</p>
          <button type="button" className="kwa__switch" onClick={() => setOn(true)} aria-label="Allumer la lumière">
            <span className="kwa__plate"><span className="kwa__rocker" /></span>
          </button>
          <p className="mono kwa__hint">Appuyez sur l’interrupteur</p>
        </div>
      )}

      {on && (
        <>
          <header className="kwa__head">
            <p className="mono kwa__stamp">{now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} · 21 h 03 · 50,01 Hz</p>
            <p className="kwa__title" aria-label={TITLE}>{typed}<span className="kwa__caret" aria-hidden="true" /></p>
            <Reveal><p className="lede">Je suis la chose la plus banale de votre journée. Vous m’avez acheté pour à peine vingt-cinq centimes et vous ne m’avez pas vu passer. Je n’ai ni couleur, ni poids, ni odeur, et je n’existe qu’une fraction de seconde : je suis produit et consommé dans le même instant.</p></Reveal>
            <Reveal delay={0.1}><p>Pourtant votre monde s’arrête sans moi, et le monde entier doit s’animer pour me faire apparaître. Moi, le kWh, aussi immatériel que je sois, je porte en moi le travail et le génie de l’humanité entière.</p></Reveal>
            <Reveal delay={0.2}><p><strong>Dépliez mon histoire.</strong> Laissez-moi vous prouver le miracle que je suis.</p></Reveal>
          </header>

          <div className="kwa__counters" aria-live="polite">
            <div><b>{open.size}</b><span>branches ouvertes sur {flat.length}</span></div>
            <div><b>{pays.length}</b><span>pays convoqués sur {allPays}</span></div>
            <div><b>{metiers.length}</b><span>métiers convoqués sur {allMet}</span></div>
          </div>

          <div className="kwa__grid">
            <div>
              <ul className="kt">
                <Branch node={TREE} id="0" open={open} toggle={toggle} />
              </ul>
              <button type="button" className="btn btn--line btn--sm kwa__all" onClick={() => setOpen(all ? new Set(['0']) : new Set(flat.map((f) => f.id)))}>
                {all ? 'Tout replier' : 'Tout déplier'}
              </button>
            </div>
            <aside className="kwa__aside">
              <DotMap lit={pays} />
              <p className="mono kwa__pays">{pays.length ? pays.join(' · ') : 'Dépliez une branche pour voir le monde s’allumer.'}</p>
            </aside>
          </div>

          <section className="kwa__end">
            <h2 className="xt-h3">Personne ne sait me faire</h2>
            <p>Comptez les branches que vous venez d’ouvrir, puis admettez qu’elles s’arrêtent là par lassitude, pas par épuisement du sujet. Derrière le forgeron de la cuve il y a le charbon du haut-fourneau ; derrière l’aiguilleur du réseau, le professeur qui lui a appris les nombres complexes ; derrière le café du chef de quart, comme chez Leonard Read, un cueilleur brésilien qui n’a jamais entendu parler de vous.</p>
            <p>Aucune de ces personnes ne travaille pour vous. Le mineur d’uranium au Kazakhstan, le soudeur de pales à Cherbourg, l’informaticienne qui maintient l’algorithme de couplage des marchés européens : aucun ne me désire, moi, le kilowattheure de 21 h 03 qui a fait chauffer vos pâtes. Et pourtant, à 21 h 03, la fréquence du réseau valait 50,01 hertz : l’équilibre était tenu, à la seconde près, sur un continent entier.</p>
            <blockquote className="kwa__quote">Le crayon de Read n’avait besoin de personne pour se coordonner dans le temps. Moi, si. Ma production doit égaler votre consommation à chaque instant, partout, sans stock.</blockquote>
            <p>Le réseau électrique contient les deux : des millions de savoir-faire dispersés, non coordonnés, et au milieu une salle de dispatching où quelques personnes équilibrent le tout en temps réel, sous des règles écrites par des États. Ni pure main invisible, ni pure planification.</p>
            <p>La vraie question n’est donc pas « faut-il un chef d’orchestre ? », mais : jusqu’où la coordination spontanée peut-elle aller quand le produit ne se stocke pas, et où doit commencer la règle ? Chaque branche dépliée est un endroit où quelqu’un a dû trancher : un marché, un tarif, une norme, un contrat de long terme.</p>
            <p>Envie de voir ce kWh naître en ce moment même ? <Link to="/ressources/reseau">Le réseau électrique, en direct →</Link></p>
            <p className="xt-small">Librement inspiré de <i>I, Pencil: My Family Tree as Told to Leonard E. Read</i>, Leonard E. Read, 1958. La structure narrative, la voix à la première personne et la généalogie qui se ramifie lui sont empruntées ; les chiffres sont des ordres de grandeur.</p>
          </section>
        </>
      )}
    </div>
  )
}
