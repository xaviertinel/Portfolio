import { Suspense, useEffect, useLayoutEffect } from 'react'
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { Cursor } from './components/Cursor'
import { CommandPalette } from './components/CommandPalette'
import { Curtain } from './components/Transitions'
import { ArcadeHost } from './game/arcade/ArcadeHost'
import { GameHud, GameProvider } from './game/Game'
import { ChatbotHost } from './components/ChatbotHost'
import { VisiteHost } from './visite/VisiteHost'
import { GlitchLayer } from './components/Glitch'
import { LangProvider, PageTranslator } from './lib/i18n'
import { Torch } from './lib/night'
import { ScrollTrigger, startSmoothScroll } from './lib/motion'
import { useScrollMemory } from './lib/retour'
import { getProject } from './data/projects'
import { RESOURCE_LIST, SUB_PAGES } from './data/resources'
import { articles } from './data/articles'
import * as P from './routes'
import { PageGuard } from './components/Secours'
import { watchLayers } from './lib/calque'

const LABELS: Record<string, string> = {
  '': 'Accueil', projets: 'Projets', fun: 'Fun', ressources: 'Ressources',
  articles: 'Articles', 'a-propos': 'À propos', contact: 'Contact', cv: 'CV', bibliotheque: 'Bibliothèque', idees: 'Boîte à idées', 'mentions-legales': 'Mentions légales',
}

function labelFor(pathname: string) {
  const [, a = '', b] = pathname.split('/')
  if (a === 'projets' && b) return getProject(b)?.short ?? 'Projet'
  if (a === 'ressources' && b) return [...RESOURCE_LIST, ...SUB_PAGES].find((x) => x.id === b)?.title ?? 'Ressource'
  if (a === 'articles' && b) return articles.find((x) => x.slug === b)?.title ?? 'Article'
  return LABELS[a] ?? '404'
}

export default function App() {
  const { pathname } = useLocation()

  useEffect(() => startSmoothScroll(), [])
  useEffect(() => P.preloadOnIntent(), [])
  useEffect(() => watchLayers(), [])
  useScrollMemory()

  // Nouvelle page : titre d'onglet, recalcul des déclencheurs au scroll.
  useLayoutEffect(() => {
    const label = labelFor(pathname)
    document.title = pathname === '/' ? 'Xav portfolio' : `${label} · Xav portfolio`
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 400)
    return () => window.clearTimeout(id)
  }, [pathname])

  return (
    <LangProvider>
      <GameProvider>
        <a className="skip" href="#contenu">Aller au contenu</a>
        <Header />
        <Curtain key={`c-${pathname}`} label={labelFor(pathname)} />
        {/* En changeant de page, l'ancienne reste affichée jusqu'à ce que la suivante soit prête. */}
        <PageGuard path={pathname}>
        <Suspense fallback={<main className="main-wait" aria-busy="true" />}>
        <main id="contenu" tabIndex={-1} key={pathname}>
          <Routes>
            <Route path="/" element={<P.Home />} />
            <Route path="/projets" element={<P.Work />} />
            <Route path="/projets/:slug" element={<P.ProjectDetail />} />
            <Route path="/recruteurs" element={<Navigate to="/a-propos" replace />} />
            <Route path="/prestations" element={<Navigate to="/contact" replace />} />
            <Route path="/missions" element={<Navigate to="/contact" replace />} />
            <Route path="/fun" element={<P.Fun />} />
            <Route path="/idees" element={<P.Ideas />} />
            <Route path="/ressources" element={<P.Resources />} />
            <Route path="/ressources/:id" element={<P.ResourceDetail />} />
            <Route path="/articles" element={<P.Articles />} />
            <Route path="/articles/:slug" element={<P.ArticleDetail />} />
            <Route path="/a-propos" element={<P.About />} />
            <Route path="/contact" element={<P.Contact />} />
            <Route path="/cv" element={<P.Cv />} />
            <Route path="/bibliotheque" element={<P.Library />} />
            <Route path="/mentions-legales" element={<P.Legal />} />
            <Route path="/livre-d-or" element={<Navigate to="/fun" replace />} />
            <Route path="*" element={<P.NotFound />} />
          </Routes>
        </main>
        </Suspense>
        </PageGuard>
        <Footer />
        <Torch />
        <GameHud />
        <ArcadeHost />
        <VisiteHost />
        <ChatbotHost />
        <CommandPalette />
        <GlitchLayer />
        <PageTranslator />
        <Cursor />
      </GameProvider>
    </LangProvider>
  )
}
