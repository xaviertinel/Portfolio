import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { aiAvailable, askAI } from './ai'

/**
 * Traduction légère : le texte français sert de clé.
 * t('Projets') renvoie « Projects » en anglais, et retombe sur le français si la traduction manque,
 * ce qui permet de traduire le site progressivement sans jamais casser l'affichage.
 */
export type Lang = 'fr' | 'en' | 'es'
export const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: 'fr', label: 'FR', name: 'Français' },
  { id: 'en', label: 'EN', name: 'English' },
  { id: 'es', label: 'ES', name: 'Español' },
]
const DICTS: Record<Exclude<Lang, 'fr'>, Record<string, string>> = { en: {}, es: {} }
const KEY = 'xt:lang'

export function initialLang(): Lang {
  const url = new URLSearchParams(window.location.search).get('lang')
  if (url === 'fr' || url === 'en' || url === 'es') return url
  const saved = localStorage.getItem(KEY)
  if (saved === 'fr' || saved === 'en' || saved === 'es') return saved
  const nav = navigator.language.slice(0, 2)
  return nav === 'es' ? 'es' : nav === 'en' ? 'en' : 'fr'
}

type Ctx = { lang: Lang; /** Change quand un dictionnaire complémentaire arrive. */ v: number; setLang: (l: Lang) => void; t: (fr: string) => string; locale: string }
const LangCtx = createContext<Ctx>({ lang: 'fr', v: 0, setLang: () => {}, t: (s) => s, locale: 'fr-FR' })

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)
  useEffect(() => {
    document.documentElement.lang = lang
    localStorage.setItem(KEY, lang)
  }, [lang])
  // Les textes longs (démos, fiches) ne se chargent que pour un visiteur anglais ou espagnol.
  const [v, setV] = useState(0)
  useEffect(() => {
    if (lang === 'fr' || LOADED.has(lang)) return
    let on = true
    ;(lang === 'en' ? import('../i18n/base-en') : import('../i18n/base-es')).then((m) => {
      if (!LOADED.has(lang)) { LOADED.add(lang); for (const [fr, tr] of Object.entries(m.default)) if (!(fr in DICTS[lang])) { DICTS[lang][fr] = tr; REV[tr] ??= fr } }
      if (on) setV((x) => x + 1)
    }).catch(() => {})
    return () => { on = false }
  }, [lang])
  // Le dictionnaire arrive avant le changement : aucun texte ne reste en français entre-temps.
  const wanted = useRef(lang)
  const setLang = useCallback((l: Lang) => {
    wanted.current = l
    loadLang(l).catch(() => {}).then(() => { if (wanted.current === l) setLangState(l) })
  }, [])
  const value = useMemo<Ctx>(() => {
    const d = lang === 'fr' ? null : DICTS[lang]
    return {
      lang,
      v,
      setLang,
      locale: lang === 'fr' ? 'fr-FR' : lang === 'es' ? 'es-ES' : 'en-GB',
      t: (fr: string) => (d ? d[fr] ?? fr : fr),
    }
  }, [lang, v, setLang])
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>
}

export const useT = () => useContext(LangCtx)

/** Langue en un bouton : chaque clic passe à la suivante. */
export function LangSwitch({ className = '' }: { className?: string }) {
  const { lang, setLang } = useT()
  const i = LANGS.findIndex((l) => l.id === lang), next = LANGS[(i + 1) % LANGS.length]
  const label = { fr: `Langue : français. Passer en ${next.name}`, en: `Language: English. Switch to ${next.name}`, es: `Idioma: español. Cambiar a ${next.name}` }[lang]
  return <button type="button" className={`lang ${className}`} data-no-tr="" aria-label={label} title={label} onClick={() => setLang(next.id)}>{LANGS[i].label}</button>
}

// ────────────────────────────────────────────────────────────────
//  Traduction de la page entière, sans réécrire chaque composant :
//  un observateur parcourt les nœuds texte et remplace ceux qui ont
//  une traduction. Le texte français sert toujours de pivot, ce qui
//  rend l'opération réversible et compatible avec les animations de
//  texte. Sans traduction connue, et si le relais IA est configuré,
//  les phrases manquantes sont traduites par lots puis mises en cache.
// ────────────────────────────────────────────────────────────────

const REV: Record<string, string> = {}
const LOADED = new Set<Lang>()

/** Charge les textes courants d'une langue. Le français est déjà dans la page. */
const MAIN: Partial<Record<Lang, Promise<void>>> = {}
export function loadLang(l: Lang): Promise<void> {
  if (l === 'fr') return Promise.resolve()
  return (MAIN[l] ??= (l === 'en' ? import('../i18n/dict-en') : import('../i18n/dict-es')).then((m) => {
    for (const [fr, tr] of Object.entries(m.default)) { DICTS[l][fr] = tr; REV[tr] = fr }
  }, (e) => { delete MAIN[l]; throw e }))
}
const CACHE_KEY = (l: Lang) => `xt:tr:${l}`
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CODE', 'PRE', 'NOSCRIPT'])

function loadCache(l: Lang): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY(l)) || '{}') } catch { return {} }
}

export function PageTranslator() {
  const { lang, v } = useT()
  useEffect(() => {
    const dict = lang === 'fr' ? null : { ...loadCache(lang), ...DICTS[lang] }
    const pending = new Set<string>()
    let timer = 0
    const writing = new WeakSet<Text>()

    const fix = (n: Text) => {
      const p = n.parentElement
      if (!p || SKIP.has(p.tagName) || p.closest('[data-no-tr]')) return
      const v = n.nodeValue ?? ''
      const key = v.trim()
      if (key.length < 2 || !/[a-zA-ZÀ-ÿ]/.test(key)) return
      const fr = REV[key] ?? key
      const out = dict ? dict[fr] : fr
      if (out === undefined) {
        if (dict && aiAvailable() && fr.length > 12 && fr.length < 900) { pending.add(fr); schedule() }
        return
      }
      if (out === key) return
      writing.add(n)
      n.nodeValue = v.replace(key, out)
    }
    const walk = (root: Node) => {
      if (root.nodeType === 3) return fix(root as Text)
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      let t: Node | null
      while ((t = w.nextNode())) fix(t as Text)
    }
    const schedule = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(async () => {
        const batch = [...pending].slice(0, 40)
        batch.forEach((b) => pending.delete(b))
        if (!batch.length || !dict) return
        try {
          const name = lang === 'en' ? 'English' : 'Spanish'
          const txt = await askAI({
            system: `Translate each French string into ${name}. Keep tone, numbers, units, brand names and typography. Return ONLY a JSON array of strings, same order, same length.`,
            messages: [{ role: 'user', content: JSON.stringify(batch) }], maxTokens: 3000, task: 'translate',
          })
          const arr = JSON.parse(txt.slice(txt.indexOf('['), txt.lastIndexOf(']') + 1)) as string[]
          const cache = loadCache(lang)
          batch.forEach((fr, i) => { if (arr[i]) { dict[fr] = arr[i]; cache[fr] = arr[i]; REV[arr[i]] = fr } })
          try { localStorage.setItem(CACHE_KEY(lang), JSON.stringify(cache)) } catch { /* plein */ }
          walk(document.body)
        } catch { /* relais indisponible : on reste en français */ }
      }, 500)
    }

    walk(document.body)
    const mo = new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === 'characterData') {
          const n = m.target as Text
          if (writing.has(n)) { writing.delete(n); continue }
          fix(n)
        } else m.addedNodes.forEach(walk)
      }
    })
    mo.observe(document.body, { subtree: true, childList: true, characterData: true })
    return () => { mo.disconnect(); window.clearTimeout(timer) }
  }, [lang, v])
  return null
}
