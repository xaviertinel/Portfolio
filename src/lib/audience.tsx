import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Audience } from '../data/site'

const KEY = 'xt:audience'
const Ctx = createContext<{ audience: Audience; setAudience: (a: Audience) => void }>({ audience: 'recruteur', setAudience: () => {} })
export const useAudience = () => useContext(Ctx)

const valid = (v: string | null): v is Audience => v === 'recruteur' || v === 'client' || v === 'curieux'

/** Le visiteur choisit qui il est ; un lien ?pour=client présélectionne le parcours. */
export function AudienceProvider({ children }: { children: ReactNode }) {
  const [audience, setAudience] = useState<Audience>(() => {
    const q = new URLSearchParams(window.location.search).get('pour')
    if (valid(q)) return q
    try {
      const s = localStorage.getItem(KEY)
      if (valid(s)) return s
    } catch { /* stockage indisponible */ }
    return 'recruteur'
  })
  useEffect(() => {
    try { localStorage.setItem(KEY, audience) } catch { /* ignoré */ }
    document.documentElement.dataset.audience = audience
  }, [audience])
  return <Ctx.Provider value={{ audience, setAudience }}>{children}</Ctx.Provider>
}
