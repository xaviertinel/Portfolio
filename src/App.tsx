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
import { GlitchLayer } from './components/Glitch'
import { LangProvider, PageTranslator } from './lib/i18n'
import { Torch } from './lib/night'
import { AudienceProvider } from './lib/audience'
import { ScrollTrigger, scrollToTop, startSmoothScroll } from './lib/motion'
import { getProject } from './data/projects'
import { articles } from './data/articles'
import Home from './pages/Home'
import Work from './pages/Work'
import ProjectDetail from './pages/ProjectDetail'
import Services from './pages/Services'
import Resources, { RESOURCE_LIST, ResourceDetail } from './pages/Resources'
import Articles, { ArticleDetail } from './pages/Articles'
import About from './pages/About'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'
import Cv from './pages/Cv'
import Library from './pages/Library'
import Guestbook from './pages/Guestbook'

const LABELS: Record<string, string> = {
  '': 'Accueil', projets: 'Projets', missions: 'Missions', ressources: 'Ressources',
  articles: 'Articles', 'a-propos': 'À propos', contact: 'Contact', cv: 'CV', bibliotheque: 'Bibliothèque', 'livre-d-or': 'Livre d’or',
}

function labelFor(pathname: string) {
  const [, a = '', b] = pathname.split('/')
  if (a === 'projets' && b) return getProject(b)?.short ?? 'Projet'
  if (a === 'ressources' && b) return RESOURCE_LIST.find((x) => x.id === b)?.title ?? 'Ressource'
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
    document.title = pathname === '/' ? 'Xavier Tinel · Data scientist et stratégie énergie' : `${label} · Xavier Tinel`
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 400)
    return () => window.clearTimeout(id)
  }, [pathname])

  return (
    <LangProvider>
    <AudienceProvider>
      <GameProvider>
        <a className="skip" href="#contenu">Aller au contenu</a>
        <Header />
        <Curtain key={`c-${pathname}`} label={labelFor(pathname)} />
        <main id="contenu" key={pathname}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/projets" element={<Work />} />
            <Route path="/projets/:slug" element={<ProjectDetail />} />
            <Route path="/recruteurs" element={<Navigate to="/a-propos" replace />} />
            <Route path="/missions" element={<Services />} />
            <Route path="/ressources" element={<Resources />} />
            <Route path="/ressources/:id" element={<ResourceDetail />} />
            <Route path="/articles" element={<Articles />} />
            <Route path="/articles/:slug" element={<ArticleDetail />} />
            <Route path="/a-propos" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/cv" element={<Cv />} />
            <Route path="/bibliotheque" element={<Library />} />
            <Route path="/livre-d-or" element={<Guestbook />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
        <Torch />
        <GameHud />
      <Arcade />
        <Chatbot />
        <CommandPalette />
        <GlitchLayer />
        <PageTranslator />
        <Cursor />
      </GameProvider>
    </AudienceProvider>
    </LangProvider>
  )
}
