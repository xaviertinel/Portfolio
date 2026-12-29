import { useEffect, useState, type ComponentType } from 'react'

/** Bola se charge une fois la page affichée et au repos : il ne retarde jamais le premier écran. */
export function ChatbotHost() {
  const [Bot, setBot] = useState<ComponentType | null>(null)
  useEffect(() => {
    let alive = true, idle = 0, t = 0
    const go = () => import('./Chatbot').then((m) => { if (alive) setBot(() => m.Chatbot) }).catch(() => {})
    const soon = () => {
      if ('requestIdleCallback' in window) idle = window.requestIdleCallback(go, { timeout: 2500 })
      else t = globalThis.setTimeout(go, 600) as unknown as number
    }
    if (document.readyState === 'complete') soon()
    else window.addEventListener('load', soon, { once: true })
    return () => { alive = false; window.removeEventListener('load', soon); if (idle) window.cancelIdleCallback(idle); globalThis.clearTimeout(t) }
  }, [])
  return Bot && <Bot />
}
