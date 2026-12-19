import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { Reveal, SplitTitle } from '../components/Motion'
import { Kwh } from '../game/Game'
import { scrollToEl } from '../lib/motion'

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

export const RESOURCE_LIST: { id: string; title: string; tag: string; note: string; node: () => ReactNode }[] = [
  { id: 'palettes', title: 'Palettes et design system BI', tag: 'Couleur', note: 'Un générateur façon Coolors, 381 palettes réfléchies, la simulation du daltonisme et un design system complet pour vos tableaux de bord.', node: () => <Palettes /> },
  { id: 'visuel', title: 'Quel visuel choisir ?', tag: 'Dataviz', note: 'Un parcours en trois questions, 28 fiches de graphiques et un atelier pour désencombrer pas à pas.', node: () => <ChartChooser /> },
  { id: 'modele', title: 'Quel modèle pour prédire ma donnée ?', tag: 'Machine learning', note: 'Cinq questions au plus, 24 fiches de modèles avec forces et faiblesses, et un cas éolien où voir chacun tourner.', node: () => <ModelChooser /> },
  { id: 'dessin', title: 'Dessinez, il prédit', tag: 'IA · séries temporelles', note: 'Tracez le début d’une courbe : Timestral, le modèle de Mistral AI, prédit la suite avec sa fourchette, directement dans votre navigateur. Puis découvrez quel modèle classique s’en approche le plus.', node: () => <Sketch /> },
  { id: 'diagnostic', title: 'Diagnostic express de votre projet data', tag: 'Méthode', note: 'Décrivez votre situation : le plan détaillé et le nombre de jours se calculent en direct.', node: () => <Diagnostic /> },
  { id: 'prompt', title: 'Améliorateur de prompt', tag: 'IA', note: 'Votre demande à une IA, notée sur huit bonnes pratiques et restructurée.', node: () => <PromptImprover /> },
  { id: 'reseau', title: 'Le réseau électrique, en direct', tag: 'Énergie · temps réel', note: 'Mix de production, CO₂ par kWh et meilleur moment pour lancer vos machines, d’après RTE.', node: () => <GridNow /> },
  { id: 'facture', title: 'Où vont vos 25 centimes ?', tag: 'Énergie', note: 'La facture d’électricité décomposée : énergie, réseau, taxes. Et ce qui se passe si les prix doublent.', node: () => <Bill /> },
  { id: 'comparateur', title: 'À quoi correspond cette énergie ?', tag: 'Énergie', note: 'Une quantité, des équivalents concrets : recharges de téléphone, douches, réacteurs.', node: () => <Comparator /> },
  { id: 'echantillon', title: 'Combien de personnes interroger ?', tag: 'Statistiques', note: 'La taille d’échantillon pour la précision que vous visez, expliquée en clair.', node: () => <SampleSize /> },
  { id: 'fichier', title: 'Statistiques express d’un fichier', tag: 'Données', note: 'Déposez un fichier : profil de chaque colonne, valeurs atypiques et corrélations. Tout reste dans votre navigateur.', node: () => <DataStats /> },
  { id: 'open-data', title: 'Données ouvertes à connaître', tag: 'Sources', note: 'Une base de 59 sources sérieuses, à filtrer, trier et interroger.', node: () => <OpenData /> },
]

function Tool({ id, n, title, note, tag, children }: { id: string; n: number; title: string; note: string; tag: string; children: ReactNode }) {
  return (
    <section className="tool" id={id} aria-labelledby={`${id}-t`}>
      <header className="tool__head">
        <span className="mono tool__n">{String(n).padStart(2, '0')}</span>
        <div>
          <p className="mono tool__tag">{tag}</p>
          <h2 id={`${id}-t`} className="tool__t">{title}</h2>
          <p className="tool__note">{note}</p>
        </div>
      </header>
      <div className="tool__body">
        <Suspense fallback={<p className="mono tool__load">Chargement…</p>}>{children}</Suspense>
      </div>
    </section>
  )
}

export default function Resources() {
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) setTimeout(() => scrollToEl(hash), 700)
  }, [hash])
  return (
    <div className="page resources">
      <section className="shell rel">
        <Kwh id="ressources" style={{ top: 12, right: '12%' }} />
        <div className="page__head">
          <p className="mono label">Gratuit · sans inscription · calculé dans votre navigateur</p>
          <SplitTitle className="page__title" delay={0.5}>Ressources</SplitTitle>
          <Reveal delay={0.7}>
            <p className="page__lede">Douze outils que j’utilise en mission, ou que j’aurais aimé avoir sous la main : couleur et dataviz, machine learning, méthode, IA, énergie, statistiques, données ouvertes. Servez-vous, partagez-les.</p>
          </Reveal>
        </div>
      </section>

      <div className="shell resources__grid">
        <nav className="resources__nav mono" aria-label="Outils">
          {RESOURCE_LIST.map((r, i) => (
            <button key={r.id} type="button" onClick={() => scrollToEl(`#${r.id}`)}>
              <span>{String(i + 1).padStart(2, '0')}</span>{r.title}
            </button>
          ))}
        </nav>
        <div className="resources__tools">
          {RESOURCE_LIST.map((r, i) => (
            <Tool key={r.id} id={r.id} n={i + 1} title={r.title} note={r.note} tag={r.tag}>{r.node()}</Tool>
          ))}
        </div>
      </div>
    </div>
  )
}
