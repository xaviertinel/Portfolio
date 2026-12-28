import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { cardPdf, loadFonts, models, toSvg, type Card, type Who } from '../lib/cards'

const START: Who = { first: 'Camille', last: 'Martin', role: 'Architecte curieuse', link: '' }
const EMPTY: Record<string, string> = { first: 'Prénom', last: 'Nom', role: 'Votre métier' }
const LABEL: Record<string, string> = { first: 'Prénom', last: 'Nom', full: 'Prénom et nom', role: 'Métier', link: 'Lien du QR code' }
const MAX: Record<string, number> = { first: 26, last: 30, full: 50, role: 44, link: 300 }

type Zone = { k: string; x: number; y: number; w: number; h: number }

/** Une face : chaque texte dessiné reçoit, au même endroit, un champ transparent où l'on tape directement. */
function Face({ svg, label, value, set, ask }: { svg: string; label: string; value: (k: string) => string; set: (k: string, v: string) => void; ask: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const [zones, setZones] = useState<Zone[]>([])
  useLayoutEffect(() => {
    const root = box.current?.querySelector('svg')
    if (!root) return
    const W = root.clientWidth || 1, H = root.clientHeight || 1, m = new Map<string, [number, number, number, number]>()
    root.querySelectorAll<SVGGraphicsElement>('[data-k]').forEach((e) => {
      const t = e.getCTM()
      if (!t) return
      const g = e.dataset.ink?.split(' ').map(Number), X0 = Number(e.getAttribute('x')), Y0 = Number(e.getAttribute('y')), b = e.getBBox()
      const [l, u, d, n0] = g ? [X0 + g[0], Y0 + g[1], X0 + g[2], Y0 + g[3]] : [b.x, b.y, b.x + b.width, b.y + b.height]
      const P = [[l, u], [d, u], [l, n0], [d, n0]].map(([x, y]) => [(t.a * x + t.c * y + t.e) / W, (t.b * x + t.d * y + t.f) / H])
      const X = P.map((p) => p[0]), Y = P.map((p) => p[1]), o = m.get(e.dataset.k!), n = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)] as [number, number, number, number]
      m.set(e.dataset.k!, o ? [Math.min(o[0], n[0]), Math.min(o[1], n[1]), Math.max(o[2], n[2]), Math.max(o[3], n[3])] : n)
    })
    setZones([...m].map(([k, [x, y, x2, y2]]) => ({ k, x, y, w: x2 - x, h: y2 - y })))
  }, [svg])
  // Entrée passe au texte suivant, Échap termine.
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') e.currentTarget.blur()
    if (e.key !== 'Enter') return
    e.preventDefault()
    const all = [...(e.currentTarget.closest('.maker')?.querySelectorAll<HTMLInputElement>('.zone input') ?? [])]
    const next = all[all.indexOf(e.currentTarget) + 1]
    if (next) next.focus(); else e.currentTarget.blur()
  }
  return (
    <div className="face" ref={box} role="group" aria-label={label}>
      <div className="face__svg" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
      {zones.map((z) => (
        <label key={z.k} className={`zone${z.k === 'link' ? ' zone--link' : ''}${z.k === 'link' && ask ? ' is-ask' : ''}`} style={{ left: `${z.x * 100}%`, top: `${z.y * 100}%`, width: `${z.w * 100}%`, height: `${z.h * 100}%` }}>
          <input value={value(z.k)} maxLength={MAX[z.k] ?? 60} aria-label={LABEL[z.k] ?? 'Texte de la carte'} placeholder={z.k === 'link' ? 'monsite.fr' : undefined}
            inputMode={z.k === 'link' ? 'url' : 'text'} autoComplete="off" autoCapitalize={z.k === 'link' ? 'none' : 'sentences'} spellCheck={false}
            onFocus={(e) => e.target.select()} onChange={(e) => set(z.k, e.target.value)} onKeyDown={onKey} />
        </label>
      ))}
    </div>
  )
}

/** On choisit un format en haut, puis on tape directement sur la carte. Tout reste dans le navigateur. */
export default function CardMaker() {
  const [who, setWho] = useState<Who>(START)
  const [own, setOwn] = useState<Record<string, Record<string, string>>>({})
  const [id, setId] = useState(models[0].id)
  const [raw, setRaw] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [ask, setAsk] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => { loadFonts().catch(() => undefined).then(() => setReady(true)) }, [])

  /** Les textes laissés vides : montrés en transparence à l'écran, absents du PDF. */
  const blank = (k: string, mid = id) => (k === 'full' ? !who.first.trim() && !who.last.trim() : k === 'link' ? false : k in who ? !who[k as keyof Who].trim() : own[mid]?.[k] !== undefined && !own[mid][k].trim())
  const ghost = (s: string) => s.replace(/<text([^>]*) data-k="(\w+)"/g, (a, b, k) => (blank(k) ? `<text opacity=".35"${b} data-k="${k}"` : a))
  const strip = (s: string) => s.replace(/<text[^>]* data-k="(\w+)"[^>]*>[^<]*<\/text>/g, (a, k) => (blank(k) ? '' : a))
  const of = (mid: string, texts: Record<string, string>): Card => ({
    first: who.first.trim() || EMPTY.first, last: who.last.trim(), role: who.role.trim() || EMPTY.role, link: who.link,
    t: Object.fromEntries(Object.entries(texts).map(([k, v]) => [k, own[mid]?.[k]?.trim() || v])),
  })
  const m = models.find((x) => x.id === id)!
  const card = useMemo(() => of(m.id, m.texts), [who, own, id]) // eslint-disable-line react-hooks/exhaustive-deps
  const minis = useMemo(() => (ready ? models.map((x) => toSvg(x.front(of(x.id, x.texts)).replace(/ data-k="[^"]*"/g, '').replace(/(id="|url\(#)(nuit|flou|trio)/g, '$1mini-$2'))) : []), [who, own, ready]) // eslint-disable-line react-hooks/exhaustive-deps

  const seen = useMemo(() => (!card.last && ['affiche', 'controle', 'reseau', 'croisement', 'nuit'].includes(id) ? { ...card, last: EMPTY.last } : card), [card, id])
  const value = (k: string) => (k === 'full' ? raw ?? `${who.first} ${who.last}`.trim() : k in who ? who[k as keyof Who] : own[id]?.[k] ?? m.texts[k] ?? '')
  const set = (k: string, v: string) => {
    if (k === 'full') {
      // « Camille Martin » : le premier mot est le prénom, le reste est le nom.
      const [a, ...b] = v.trimStart().split(' ')
      setRaw(v); setWho((w) => ({ ...w, first: a, last: b.join(' ').trimStart() }))
    } else if (k in who) { setRaw(null); setWho((w) => ({ ...w, [k]: v })); if (k === 'link') setAsk(false) } else setOwn((o) => ({ ...o, [id]: { ...o[id], [k]: v } }))
  }
  const save = async () => {
    // Sans lien, le code mènerait ailleurs : on le demande avant de créer le PDF.
    if (!who.link.trim()) { setAsk(true); root.current?.querySelector<HTMLInputElement>('.zone--link input')?.focus(); return }
    setBusy(true)
    try {
      const url = URL.createObjectURL(await cardPdf({ ...m, front: (c) => strip(m.front(c)), back: (c) => strip(m.back(c)) }, card)), a = document.createElement('a')
      a.href = url; a.download = `carte-${m.id}-${[who.first, who.last].filter(Boolean).join('-').toLowerCase().normalize('NFD').replace(/[^a-z0-9-]+/g, '')}.pdf`
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 4000)
    } finally { setBusy(false) }
  }
  const pick = (x: string, el: HTMLElement) => { setId(x); el.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }) }

  return (
    <div className="maker" ref={root}>
      <div className="maker__pick" data-no-tr="" role="group" aria-label="Format de la carte">
        {models.map((x, i) => (
          <button key={x.id} type="button" aria-pressed={x.id === id} aria-label={x.name} title={x.name} onClick={(e) => pick(x.id, e.currentTarget)} dangerouslySetInnerHTML={{ __html: minis[i] ?? '' }} />
        ))}
      </div>
      {ready && (
        <div className="maker__faces" data-no-tr="">
          <Face key={`${id}-r`} label="Recto" svg={ghost(toSvg(m.front(seen)))} value={value} set={set} ask={ask} />
          <Face key={`${id}-v`} label="Verso" svg={ghost(toSvg(m.back(seen)))} value={value} set={set} ask={ask} />
        </div>
      )}
      <div className="maker__end">
        <p>{ask ? 'Il manque votre lien : écrivez-le sur le QR code.' : 'Touchez un texte de la carte pour le changer, ou le QR code pour mettre votre lien.'}</p>
        <button type="button" className="btn btn--ink" onClick={save} disabled={busy}>{busy ? 'Préparation…' : 'Télécharger le PDF'}</button>
      </div>
    </div>
  )
}
