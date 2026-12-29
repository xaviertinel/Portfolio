import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import { preloadPath } from './routes'
import { initialLang, loadLang } from './lib/i18n'
import './styles/base.css'
import './styles/chrome.css'
import './styles/home.css'
import './styles/pages.css'
import './styles/vivant.css'
import './styles/atlas.css'
import './styles/quiz.css'
import './styles/v3.css'
import './styles/demos.css'
import './styles/stats.css'
import './styles/tools.css'
import './styles/arcade.css'
import './styles/cards.css'
import './styles/library.css'
import './styles/retours.css'
import './styles/ressources.css'
import './styles/visite.css'

// Après une mise en ligne, un onglet ouvert cherche parfois un fichier qui n'existe plus : on recharge la page, une fois.
window.addEventListener('vite:preloadError', (e) => {
  try {
    const last = Number(sessionStorage.getItem('xt:relance') ?? 0)
    if (Date.now() - last < 15000) return
    sessionStorage.setItem('xt:relance', String(Date.now()))
  } catch { return }
  e.preventDefault()
  window.location.reload()
})

const base = import.meta.env.BASE_URL
const here = `/${window.location.pathname.slice(base.length)}`

// Cloudflare Pages renvoie index.html pour toute route inconnue
// (voir public/_redirects) ; sur GitHub Pages, 404.html joue ce rôle.
const show = () => ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter basename={base}>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)

// La page demandée et sa langue arrivent d'abord : tout s'affiche d'un coup, sans saut.
Promise.all([preloadPath(here), loadLang(initialLang())]).then(show, show)
