import { useEffect, useLayoutEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { Cursor } from './components/Cursor'
import { CommandPalette } from './components/CommandPalette'
import { Curtain, Preloader } from './components/Transitions'
import { GameHud, GameProvider } from './game/Game'
import { AudienceProvider } from './lib/audience'
import { ScrollTrigger, scrollToTop, startSmoothScroll } from './lib/motion'
import { getProject } from './data/projects'
import { articles } from './data/articles'
import Home from './pages/Home'
import Work from './pages/Work'
import ProjectDetail from './pages/ProjectDetail'
import Recruiters from './pages/Recruiters'
import Services from './pages/Services'
import Resources from './pages/Resources'
import Articles, { ArticleDetail } from './pages/Articles'
import About from './pages/About'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'

const LABELS: Record<string, string> = {
  '': 'Accueil', projets: 'Projets', recruteurs: 'Recruteurs', missions: 'Missions', ressources: 'Ressources',
  articles: 'Articles', 'a-propos': 'À propos', contact: 'Contact',
}

function labelFor(pathname: string) {
  const [, a = '', b] = pathname.split('/')
  if (a === 'projets' && b) return getProject(b)?.short ?? 'Projet'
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
    document.title = pathname === '/' ? 'Xavier Tinel · Data, stratégie et énergie' : `${label} · Xavier Tinel`
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 400)
    return () => window.clearTimeout(id)
  }, [pathname])

  return (
    <AudienceProvider>
      <GameProvider>
        <Preloader />
        <a className="skip" href="#contenu">Aller au contenu</a>
        <Header />
        <Curtain key={`c-${pathname}`} label={labelFor(pathname)} />
        <main id="contenu" key={pathname}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/projets" element={<Work />} />
            <Route path="/projets/:slug" element={<ProjectDetail />} />
            <Route path="/recruteurs" element={<Recruiters />} />
            <Route path="/missions" element={<Services />} />
            <Route path="/ressources" element={<Resources />} />
            <Route path="/articles" element={<Articles />} />
            <Route path="/articles/:slug" element={<ArticleDetail />} />
            <Route path="/a-propos" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
        <GameHud />
        <CommandPalette />
        <Cursor />
      </GameProvider>
    </AudienceProvider>
  )
}
