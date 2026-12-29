import { Component, type ReactNode } from 'react'

const KEY = 'xt:relance'
const isMissingFile = (e: unknown) => /dynamically imported module|importing a module|module script|failed to fetch|preload/i.test(String((e as Error)?.message ?? e))

/** Vrai une fois par quart de minute : recharger en boucle ne servirait à rien. */
function mayReload() {
  try {
    if (!navigator.onLine || Date.now() - Number(sessionStorage.getItem(KEY) ?? 0) < 15000) return false
    sessionStorage.setItem(KEY, String(Date.now()))
    return true
  } catch { return false }
}

type Props = { children: ReactNode; path: string }

/**
 * Une page dont le fichier manque : après une mise en ligne, un onglet resté ouvert cherche l'ancien.
 * On recharge une fois. Si cela ne suffit pas (coupure de réseau), on le dit, avec un bouton.
 */
export class PageGuard extends Component<Props, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(e: unknown) { if (isMissingFile(e) && mayReload()) window.location.reload() }
  componentDidUpdate(prev: Props) { if (prev.path !== this.props.path && this.state.failed) this.setState({ failed: false }) }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main id="contenu" tabIndex={-1} className="main-wait">
        <div className="page shell">
          <h1 className="page__title">Page bloquée</h1>
          <p style={{ marginTop: 14 }}>Vérifiez votre connexion, puis réessayez.</p>
          <p style={{ marginTop: 20 }}><button type="button" className="btn btn--ink" onClick={() => window.location.reload()}>Réessayer</button></p>
        </div>
      </main>
    )
  }
}

/** Un élément en plus (icône animée, jeu, visite) qui ne se charge pas ne doit pas emporter la page. */
export class ExtraGuard extends Component<{ children: ReactNode; fallback?: ReactNode; onFail?: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail?.() }
  render() { return this.state.failed ? this.props.fallback ?? null : this.props.children }
}
