import { lazy, Suspense, type CSSProperties, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { Reveal, SplitTitle } from '../components/Motion'
import { Back } from '../components/Back'
import { ResArt } from '../components/ResArt'
import { RESOURCE_LIST, SUB_PAGES } from '../data/resources'
import { Kwh } from '../game/Game'

const Palettes = lazy(() => import('../resources/Palettes'))
const ChartChooser = lazy(() => import('../resources/ChartChooser'))
const ModelChooser = lazy(() => import('../resources/ModelChooser'))
const Prompts = lazy(() => import('../resources/Prompts'))
const OpenData = lazy(() => import('../resources/OpenData'))
const BeforeAfter = lazy(() => import('../resources/BeforeAfter'))
const CardStudio = lazy(() => import('../resources/CardStudio'))
const CardAlbum = lazy(() => import('../components/CardAlbum'))

const NODES: Record<string, () => ReactNode> = {
  cartes: () => <CardAlbum />, 'carte-de-visite': () => <CardStudio />, 'avant-apres': () => <BeforeAfter />, palettes: () => <Palettes />,
  visuel: () => <ChartChooser />, modele: () => <ModelChooser />, prompt: () => <Prompts />, 'open-data': () => <OpenData />,
}

export function ResCard({ id, title, note }: { id: string; title: string; note?: string }) {
  return (
    <Link to={`/ressources/${id}`} className="rc">
      <ResArt id={id} /><b>{title}</b>{note && <span>{note}</span>}
    </Link>
  )
}

/** Les cartes, tout de suite. */
export default function Resources() {
  const { hash } = useLocation()
  // Anciens liens /ressources#id : on redirige vers la page de l'outil.
  if (hash && NODES[hash.slice(1)]) return <Navigate to={`/ressources/${hash.slice(1)}`} replace />
  return (
    <div className="page rsp">
      <section className="shell rel">
        <Kwh id="ressources" style={{ top: -8, right: '12%' }} />
        <h1 className="sr-only">Ressources</h1>
        <Reveal className="rsp__grid" stagger={0.05}>
          {RESOURCE_LIST.map((r) => <ResCard key={r.id} id={r.id} title={r.title} note={r.note} />)}
        </Reveal>
      </section>
    </div>
  )
}

/** Un outil en pleine page, puis les autres à faire défiler. */
export function ResourceDetail() {
  const { id = '' } = useParams()
  const r = [...RESOURCE_LIST, ...SUB_PAGES].find((x) => x.id === id)
  if (!r) return <Navigate to="/ressources" replace />
  const parent = 'parent' in r ? String(r.parent) : r.id, title = r.page ?? r.title
  return (
    <div className={`page rsd rsd--${r.id}`}>
      <section className="shell">
        <Back to={parent === r.id ? '/ressources' : `/ressources/${parent}`}>{parent === r.id ? 'Ressources' : 'Mes cartes de visite'}</Back>
        <header className="rsd__head" style={{ '--ch': title.length } as CSSProperties}>
          <SplitTitle className="rsd__t" delay={0.2}>{title}</SplitTitle>
          {r.lede && <p>{r.lede}</p>}
        </header>
        <Suspense fallback={<p className="rsd__load">Chargement…</p>}>{NODES[r.id]()}</Suspense>
      </section>
      <aside className="rsd__more" aria-labelledby="rsd-more">
        <h2 id="rsd-more" className="shell">Autres ressources gratuites</h2>
        <ul>{RESOURCE_LIST.filter((x) => x.id !== parent).map((x) => <li key={x.id}><ResCard id={x.id} title={x.title} /></li>)}</ul>
      </aside>
    </div>
  )
}
