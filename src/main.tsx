import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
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

// Cloudflare Pages renvoie index.html pour toute route inconnue
// (voir public/_redirects) ; sur GitHub Pages, 404.html joue ce rôle.
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
