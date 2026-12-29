import { useEffect, useLayoutEffect } from 'react'
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { Cursor } from './components/Cursor'
import { CommandPalette } from './components/CommandPalette'
import { Curtain } from './components/Transitions'
import { Arcade } from './game/arcade/Arcade'
import { GameHud, GameProvider } from './game/Game'
import { Chatbot } from './components/Chatbot'
import { VisiteHost } from './visite/VisiteHost'
import { GlitchLayer } from './components/Glitch'
import { LangProvider, PageTranslator } from './lib/i18n'
import { Torch } from './lib/night'
import { ScrollTrigger, scrollToTop, startSmoothScroll } from './lib/motion'
import { getProject } from './data/projects'
import { RESOURCE_LIST, SUB_PAGES } from './data/resources'
import { articles } from './data/articles'
import Home from './pages/Home'
import Work from './pages/Work'
import ProjectDetail from './pages/ProjectDetail'
import Resources, { ResourceDetail } from './pages/Resources'
import Articles, { ArticleDetail } from './pages/Articles'
import About from './pages/About'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'
import Fun from './pages/Fun'
import Ideas from './pages/Ideas'
import Cv from './pages/Cv'
import Library from './pages/Library'
import Legal from './pages/Legal'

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

  // Nouvelle page : retour en haut, titre d'onglet, recalcul des déclencheurs au scroll.
  useLayoutEffect(() => {
    scrollToTop()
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
        <main id="contenu" tabIndex={-1} key={pathname}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/projets" element={<Work />} />
            <Route path="/projets/:slug" element={<ProjectDetail />} />
            <Route path="/recruteurs" element={<Navigate to="/a-propos" replace />} />
            <Route path="/prestations" element={<Navigate to="/contact" replace />} />
            <Route path="/missions" element={<Navigate to="/contact" replace />} />
            <Route path="/fun" element={<Fun />} />
            <Route path="/idees" element={<Ideas />} />
            <Route path="/ressources" element={<Resources />} />
            <Route path="/ressources/:id" element={<ResourceDetail />} />
            <Route path="/articles" element={<Articles />} />
            <Route path="/articles/:slug" element={<ArticleDetail />} />
            <Route path="/a-propos" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/cv" element={<Cv />} />
            <Route path="/bibliotheque" element={<Library />} />
            <Route path="/mentions-legales" element={<Legal />} />
            <Route path="/livre-d-or" element={<Navigate to="/fun" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
        <Torch />
        <GameHud />
      <Arcade />
        <VisiteHost />
        <Chatbot />
        <CommandPalette />
        <GlitchLayer />
        <PageTranslator />
        <Cursor />
      </GameProvider>
    </LangProvider>
  )
}
