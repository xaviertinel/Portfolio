import { lazy, Suspense, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { Reveal, SplitTitle } from '../components/Motion'
import { PixelIcon, type IconName } from '../components/PixelIcon'
import { Figure, type FigureName } from '../components/Figure'
import { Kwh } from '../game/Game'

const Palettes = lazy(() => import('../resources/Palettes'))
const ChartChooser = lazy(() => import('../resources/ChartChooser'))
const ModelChooser = lazy(() => import('../resources/ModelChooser'))
const Sketch = lazy(() => import('../resources/Sketch'))
const Diagnostic = lazy(() => import('../resources/Diagnostic'))
const PromptImprover = lazy(() => import('../resources/PromptImprover'))
const GridNow = lazy(() => import('../resources/GridNow'))
const Bill = lazy(() => import('../resources/Bill'))
const Comparator = lazy(() => import('../resources/Comparator'))
const SampleSize = lazy(() => import('../resources/SampleSize'))
const DataStats = lazy(() => import('../resources/DataStats'))
const OpenData = lazy(() => import('../resources/OpenData'))

export const RESOURCE_LIST: { id: string; icon: IconName; fig: FigureName; title: string; tag: string; note: string; node: () => ReactNode }[] = [
  { id: 'palettes', icon: 'palette', fig: 'Riffle', title: 'Palettes et design system BI', tag: 'Couleur', note: 'Un générateur façon Coolors, 381 palettes réfléchies, la simulation du daltonisme et un design system complet pour vos tableaux de bord.', node: () => <Palettes /> },
  { id: 'visuel', icon: 'bars', fig: 'Plot', title: 'Quel visuel choisir ?', tag: 'Dataviz', note: 'Un parcours en trois questions, 28 fiches de graphiques et un atelier pour désencombrer pas à pas.', node: () => <ChartChooser /> },
  { id: 'modele', icon: 'brain', fig: 'Relay', title: 'Quel modèle pour prédire ma donnée ?', tag: 'Machine learning', note: 'Cinq questions au plus, 24 fiches de modèles avec forces et faiblesses, et un cas éolien où voir chacun tourner.', node: () => <ModelChooser /> },
  { id: 'dessin', icon: 'pen', fig: 'Terrain', title: 'Dessinez, il prédit', tag: 'IA · séries temporelles', note: 'Tracez le début d’une courbe : Timestral, le modèle de Mistral AI, prédit la suite avec sa fourchette, directement dans votre navigateur. Puis découvrez quel modèle classique s’en approche le plus.', node: () => <Sketch /> },
  { id: 'diagnostic', icon: 'search', fig: 'Loupe', title: 'Diagnostic express de votre projet data', tag: 'Méthode', note: 'Décrivez votre situation : le plan détaillé et le nombre de jours se calculent en direct.', node: () => <Diagnostic /> },
  { id: 'prompt', icon: 'chat', fig: 'Terminal', title: 'Améliorateur de prompt', tag: 'IA', note: 'Votre demande à une IA, notée sur huit bonnes pratiques et restructurée.', node: () => <PromptImprover /> },
  { id: 'reseau', icon: 'bolt', fig: 'Hub', title: 'Le réseau électrique, en direct', tag: 'Énergie · temps réel', note: 'Mix de production, CO₂ par kWh et meilleur moment pour lancer vos machines, d’après RTE.', node: () => <GridNow /> },
  { id: 'facture', icon: 'euro', fig: 'Stack', title: 'Où vont vos 25 centimes ?', tag: 'Énergie', note: 'La facture d’électricité décomposée : énergie, réseau, taxes. Et ce qui se passe si les prix doublent.', node: () => <Bill /> },
  { id: 'comparateur', icon: 'scan', fig: 'Elevator', title: 'À quoi correspond cette énergie ?', tag: 'Énergie', note: 'Une quantité, des équivalents concrets : recharges de téléphone, douches, réacteurs.', node: () => <Comparator /> },
  { id: 'echantillon', icon: 'scatter', fig: 'Sieve', title: 'Combien de personnes interroger ?', tag: 'Statistiques', note: 'La taille d’échantillon pour la précision que vous visez, expliquée en clair.', node: () => <SampleSize /> },
  { id: 'fichier', icon: 'db', fig: 'Format', title: 'Statistiques express d’un fichier', tag: 'Données', note: 'Déposez un fichier : profil de chaque colonne, valeurs atypiques et corrélations. Tout reste dans votre navigateur.', node: () => <DataStats /> },
  { id: 'open-data', icon: 'globe', fig: 'Cabinet', title: 'Données ouvertes à connaître', tag: 'Sources', note: 'Une base de 59 sources sérieuses, à filtrer, trier et interroger.', node: () => <OpenData /> },
]

/** Galerie : douze tuiles, chacune ouvre son outil en pleine page. */
export default function Resources() {
  const { hash } = useLocation()
  // Anciens liens /ressources#id : on redirige vers la page de l'outil.
  if (hash && RESOURCE_LIST.some((r) => r.id === hash.slice(1))) return <Navigate to={`/ressources/${hash.slice(1)}`} replace />
  return (
    <div className="page resources">
      <section className="shell rel">
        <Kwh id="ressources" style={{ top: 12, right: '12%' }} />
        <div className="page__head">
          <p className="mono label">Gratuit · sans inscription · calculé dans votre navigateur</p>
          <SplitTitle className="page__title" delay={0.5}>Ressources</SplitTitle>
          <Reveal delay={0.7}>
            <p className="page__lede">Douze outils que j’utilise en mission, ou que j’aurais aimé avoir sous la main. Couleur, dataviz, machine learning, IA, énergie, statistiques et données ouvertes : choisissez une tuile, l’outil s’ouvre en pleine page.</p>
          </Reveal>
        </div>
      </section>

      <Reveal className="shell rgal" stagger={0.05}>
        {RESOURCE_LIST.map((r, i) => (
          <Link key={r.id} to={`/ressources/${r.id}`} className="rgal__tile pxi-host">
            <span className="rgal__top">
              <span className="mono rgal__n">{String(i + 1).padStart(2, '0')}</span>
              <span className="mono rgal__tag">{r.tag}</span>
            </span>
            <Figure name={r.fig} label={`Illustration : ${r.title}`} className="rgal__fig" />
            <span className="rgal__t">{r.title}</span>
            <span className="rgal__note">{r.note}</span>
            <span className="rgal__go mono">Ouvrir <PixelIcon name="arrow" size={14} /></span>
          </Link>
        ))}
      </Reveal>
    </div>
  )
}

/** Un outil en pleine page, avec navigation vers le précédent et le suivant. */
export function ResourceDetail() {
  const { id } = useParams()
  const i = RESOURCE_LIST.findIndex((r) => r.id === id)
  if (i < 0) return <Navigate to="/ressources" replace />
  const r = RESOURCE_LIST[i]
  const prev = RESOURCE_LIST[(i + RESOURCE_LIST.length - 1) % RESOURCE_LIST.length]
  const next = RESOURCE_LIST[(i + 1) % RESOURCE_LIST.length]
  return (
    <div className="page resources rdet">
      <section className="shell">
        <Link to="/ressources" className="rdet__back mono pxi-host"><PixelIcon name="grid" size={14} /> Toutes les ressources</Link>
        <header className="rdet__head">
          <Figure name={r.fig} label={`Illustration : ${r.title}`} className="rdet__fig" intensity={0.8} />
          <div>
            <p className="mono label">{String(i + 1).padStart(2, '0')} / {RESOURCE_LIST.length} · {r.tag}</p>
            <SplitTitle className="page__title page__title--md" delay={0.4}>{r.title}</SplitTitle>
            <p className="page__lede">{r.note}</p>
          </div>
        </header>
        <div className="tool__body rdet__body">
          <Suspense fallback={<p className="mono tool__load">Chargement…</p>}>{r.node()}</Suspense>
        </div>
        <nav className="rdet__nav" aria-label="Autres ressources">
          <Link to={`/ressources/${prev.id}`} className="rdet__pn pxi-host"><span className="mono">← Précédent</span><b>{prev.title}</b></Link>
          <Link to={`/ressources/${next.id}`} className="rdet__pn rdet__pn--next pxi-host"><span className="mono">Suivant →</span><b>{next.title}</b></Link>
        </nav>
      </section>
    </div>
  )
}
