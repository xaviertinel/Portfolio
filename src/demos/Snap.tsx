import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon, type IconName } from '../components/Icon'

// ────────────────────────────────────────────────────────────────
//  « Votre photo » : prenez un objet autour de vous en photo.
//  1. MobileNet (TensorFlow.js) le reconnaît, dans le navigateur :
//     la photo ne quitte jamais l'appareil.
//  2. Wikidata donne son nom en français (seul le nom de la classe
//     part sur le réseau, jamais l'image).
//  3. L'objet est rattaché à un catalogue, puis rapproché d'une
//     immobilisation SAP, critère par critère. Catalogue et lignes
//     SAP sont fictifs.
// ────────────────────────────────────────────────────────────────

type Pred = { en: string; p: number }
type Model = { classify: (el: HTMLCanvasElement | HTMLImageElement, k?: number) => Promise<{ className: string; probability: number }[]> }
type Win = Window & { mobilenet?: { load: (o: { version: number; alpha: number }) => Promise<Model> } }

const TF = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js'
const MN = 'https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js'
let modelP: Promise<Model> | null = null
const script = (src: string) => new Promise<void>((res, rej) => {
  if (document.querySelector(`script[src="${src}"]`)) { res(); return }
  const s = document.createElement('script'); s.src = src; s.async = true; s.onload = () => res(); s.onerror = () => rej(new Error('script')); document.head.appendChild(s)
})
function model() {
  modelP ??= (async () => { await script(TF); await script(MN); return (window as Win).mobilenet!.load({ version: 2, alpha: 1.0 }) })()
  modelP.catch(() => { modelP = null })
  return modelP
}

/** Nom français d'une classe ImageNet, via Wikidata. */
const frCache = new Map<string, { fr: string; desc: string }>()
async function french(en: string) {
  if (frCache.has(en)) return frCache.get(en)!
  const q = encodeURIComponent(en)
  const s = await fetch(`https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${q}&language=en&type=item&limit=1&format=json&origin=*`).then((r) => r.json())
  const id = s.search?.[0]?.id
  let out = { fr: en, desc: '' }
  if (id) {
    const e = await fetch(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${id}&props=labels|descriptions&languages=fr|en&format=json&origin=*`).then((r) => r.json())
    const ent = e.entities?.[id]
    out = { fr: ent?.labels?.fr?.value ?? en, desc: ent?.descriptions?.fr?.value ?? ent?.descriptions?.en?.value ?? '' }
  }
  frCache.set(en, out)
  return out
}

// Familles du catalogue (fictif), reconnues par mots-clés sur la classe anglaise.
type Fam = { id: string; name: string; icon: IconName; code: string; years: number; re: RegExp }
const FAMS: Fam[] = [
  { id: 'it', name: 'Matériel informatique', icon: 'mobile', code: 'INF', years: 3, re: /computer|keyboard|mouse|monitor|laptop|notebook|screen|phone|cellular|printer|desktop|modem|ipod|joystick|remote|projector|television|calculator/i },
  { id: 'elec', name: 'Équipement électrique', icon: 'plug', code: 'ELE', years: 10, re: /plug|switch|socket|bulb|lamp|fan|heater|radiator|cable|transformer|power|electric|spotlight|torch|loudspeaker|radio/i },
  { id: 'tool', name: 'Outillage', icon: 'wrench', code: 'OUT', years: 5, re: /screwdriver|hammer|wrench|drill|saw|plier|tool|ladder|chain|shovel|hatchet|plane|rule|scale|hook|padlock/i },
  { id: 'furn', name: 'Mobilier de bureau', icon: 'home', code: 'MOB', years: 10, re: /chair|desk|table|couch|sofa|shelf|bookcase|wardrobe|cabinet|chest|bench|stool|bed|file|drawer|curtain|shade/i },
  { id: 'veh', name: 'Véhicules et engins', icon: 'car', code: 'VEH', years: 5, re: /car\b|truck|van|bicycle|bike|motor|bus|wagon|cab|jeep|forklift|tractor|scooter|trailer|tire|wheel/i },
  { id: 'kit', name: 'Équipement de site', icon: 'box', code: 'SIT', years: 5, re: /mug|cup|bottle|kettle|coffee|espresso|refrigerator|microwave|toaster|pot|pan|plate|bowl|washer|dishwasher|vending|water|jug|pitcher/i },
]
const OTHER: Fam = { id: 'misc', name: 'Petit matériel', icon: 'box', code: 'DIV', years: 1, re: /./ }
const famOf = (en: string) => FAMS.find((f) => f.re.test(en)) ?? OTHER

const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h }
const abbr = (fr: string) => fr.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 1).map((w) => (w.length > 7 ? w.slice(0, 5) : w)).slice(0, 3).join(' ')

/** Lignes SAP fictives : la bonne, un homonyme ailleurs, un voisin de bureau. */
function sapFor(fr: string, fam: Fam) {
  const h = hash(fr)
  const lib = abbr(fr) || 'OBJET'
  const val = 120 + (h % 40) * 25
  return [
    { id: `${4100000 + (h % 90000)}`, label: `${lib} ${fam.code} AG RABAT`, site: 'Agence Rabat', cc: `${fam.code}-RAB-01`, nbv: Math.round(val * 0.62), c: { lib: 0.92, fam: 1, loc: 1, cc: 1 } },
    { id: `${4100000 + ((h >> 3) % 90000)}`, label: `${lib} ${fam.code} AG OUJDA`, site: 'Agence Oujda', cc: `${fam.code}-OUJ-02`, nbv: Math.round(val * 0.4), c: { lib: 0.9, fam: 1, loc: 0, cc: 0.2 } },
    { id: `${4100000 + ((h >> 5) % 90000)}`, label: `LOT ${fam.code} DIVERS AG RABAT`, site: 'Agence Rabat', cc: `${fam.code}-RAB-01`, nbv: Math.round(val * 1.8), c: { lib: 0.25, fam: 1, loc: 1, cc: 1 } },
  ]
}
const CRIT = [
  { id: 'lib', name: 'Libellé', w: 0.4 }, { id: 'fam', name: 'Famille', w: 0.15 }, { id: 'loc', name: 'Localisation', w: 0.25 }, { id: 'cc', name: 'Centre de coût', w: 0.2 },
] as const

type Phase = 'idle' | 'live' | 'think' | 'done' | 'err'

export default function Snap() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [shot, setShot] = useState<string>('')
  const [preds, setPreds] = useState<Pred[]>([])
  const [pick, setPick] = useState(0)
  const [name, setName] = useState<{ fr: string; desc: string } | null>(null)
  const [err, setErr] = useState('')
  const video = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream | null>(null)
  const file = useRef<HTMLInputElement>(null)

  const stop = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null }
  useEffect(() => () => stop(), [])
  // Le modèle se charge dès l'ouverture, pour répondre vite au déclic.
  useEffect(() => { model().catch(() => {}) }, [])

  const live = async () => {
    setErr('')
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      stream.current = s
      setPhase('live')
      requestAnimationFrame(() => { if (video.current) { video.current.srcObject = s; video.current.play().catch(() => {}) } })
    } catch { file.current?.click() }
  }

  const analyse = async (canvas: HTMLCanvasElement) => {
    setShot(canvas.toDataURL('image/jpeg', 0.85)); setPhase('think'); setName(null); setPick(0)
    try {
      const m = await model()
      const r = await m.classify(canvas, 3)
      setPreds(r.map((x) => ({ en: x.className.split(',')[0].trim(), p: x.probability })))
      setPhase('done')
    } catch { setErr('Le modèle n’a pas pu se charger. Vérifiez la connexion et réessayez.'); setPhase('err') }
  }

  const snap = () => {
    const v = video.current
    if (!v) return
    const c = document.createElement('canvas')
    const s = Math.min(v.videoWidth, v.videoHeight)
    c.width = c.height = 448
    c.getContext('2d')!.drawImage(v, (v.videoWidth - s) / 2, (v.videoHeight - s) / 2, s, s, 0, 0, 448, 448)
    stop(); analyse(c)
  }
  const fromFile = (f?: File) => {
    if (!f) return
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas'); const s = Math.min(img.width, img.height)
      c.width = c.height = 448
      c.getContext('2d')!.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 448, 448)
      URL.revokeObjectURL(img.src); stop(); analyse(c)
    }
    img.src = URL.createObjectURL(f)
  }

  const cur = preds[pick]
  useEffect(() => {
    if (!cur) return
    let ok = true
    setName(null)
    french(cur.en).then((n) => { if (ok) setName(n) }).catch(() => { if (ok) setName({ fr: cur.en, desc: '' }) })
    return () => { ok = false }
  }, [cur])

  const fam = cur ? famOf(cur.en) : OTHER
  const fr = name?.fr ?? cur?.en ?? ''
  const lines = useMemo(() => (fr ? sapFor(fr, fam) : []), [fr, fam])
  const scored = lines.map((l) => ({ ...l, total: Math.round(100 * CRIT.reduce((a, k) => a + k.w * l.c[k.id], 0)) })).sort((a, b) => b.total - a.total)
  const code = fr ? `CAT-${fam.code}-${String(hash(fr) % 10000).padStart(4, '0')}` : ''
  const reset = () => { stop(); setPhase('idle'); setShot(''); setPreds([]); setName(null) }

  return (
    <div className="snap">
      <input ref={file} type="file" accept="image/*" capture="environment" hidden onChange={(e) => fromFile(e.target.files?.[0])} />

      <div className="snap__stage">
        {phase === 'idle' && (
          <div className="snap__start">
            <span className="snap__lens"><Icon name="camera" size={34} weight="duotone" /></span>
            <p className="snap__t">Prenez en photo un objet autour de vous.</p>
            <p className="snap__s">Une IA le reconnaît, l’inscrit à l’inventaire, puis retrouve sa ligne dans la comptabilité. La photo reste sur votre appareil.</p>
            <div className="snap__btns">
              <button type="button" className="btn btn--ink" onClick={live}><Icon name="camera" size={18} /> Activer la caméra</button>
              <button type="button" className="btn btn--line" onClick={() => file.current?.click()}><Icon name="photo" size={18} /> Choisir une photo</button>
            </div>
          </div>
        )}
        {phase === 'live' && (
          <div className="snap__live">
            <video ref={video} playsInline muted />
            <span className="snap__frame" aria-hidden="true" />
            <div className="snap__livebar">
              <button type="button" className="snap__x" onClick={reset} aria-label="Fermer la caméra"><Icon name="close" size={18} /></button>
              <button type="button" className="snap__shutter" onClick={snap} aria-label="Prendre la photo" />
              <span />
            </div>
          </div>
        )}
        {(phase === 'think' || phase === 'done' || phase === 'err') && shot && (
          <figure className={`snap__shot${phase === 'think' ? ' is-think' : ''}`}>
            <img src={shot} alt="Votre photo" />
            {phase === 'think' && <span className="snap__scan" aria-hidden="true" />}
            <button type="button" className="snap__again" onClick={reset}><Icon name="undo" size={16} /> Nouvelle photo</button>
          </figure>
        )}
      </div>

      {phase === 'err' && <p className="snap__err" role="alert">{err}</p>}

      {(phase === 'think' || phase === 'done') && (
        <ol className="snap__steps">
          <li className={`snap__step${phase === 'done' ? ' is-done' : ' is-run'}`}>
            <p className="mono snap__k"><Icon name="brain" size={16} weight="duotone" /> 1 · Identification par IA</p>
            {phase === 'think' ? <p className="snap__wait">Analyse de l’image…</p> : (
              <>
                <p className="snap__name">{fr || '…'}{name?.desc && <small>{name.desc}</small>}</p>
                <ul className="snap__preds" aria-label="Autres hypothèses du modèle">
                  {preds.map((x, i) => (
                    <li key={x.en}>
                      <button type="button" aria-pressed={i === pick} onClick={() => setPick(i)}>
                        <span className="snap__bar" style={{ ['--w' as string]: Math.max(0.04, x.p) }} />
                        <span className="snap__en">{x.en}</span><b className="mono">{Math.round(x.p * 100)} %</b>
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="snap__hint mono">Pas le bon objet ? Touchez une autre hypothèse.</p>
              </>
            )}
          </li>

          {phase === 'done' && cur && <>
            <li className="snap__step is-done" style={{ animationDelay: '0.15s' }}>
              <p className="mono snap__k"><Icon name="books" size={16} weight="duotone" /> 2 · Inventaire physique</p>
              <div className="snap__cat">
                <span className="snap__fam"><Icon name={fam.icon} size={22} weight="duotone" /></span>
                <dl>
                  <div><dt>Article</dt><dd className="mono">{code}</dd></div>
                  <div><dt>Famille</dt><dd>{fam.name}</dd></div>
                  <div><dt>Libellé normalisé</dt><dd className="mono">{abbr(fr) || 'OBJET'}</dd></div>
                  <div><dt>Amortissement</dt><dd>{fam.years} an{fam.years > 1 ? 's' : ''}</dd></div>
                </dl>
              </div>
            </li>
            <li className="snap__step is-done" style={{ animationDelay: '0.3s' }}>
              <p className="mono snap__k"><img className="snap__sap" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" alt="SAP" /> 3 · Rapprochement comptable</p>
              <ul className="snap__sapl">
                {scored.map((l, i) => (
                  <li key={l.id} className={i === 0 ? 'is-best' : ''}>
                    <div className="snap__saphead">
                      <span className="mono">{l.id}</span><b>{l.label}</b>
                      <span className={`snap__score${l.total >= 80 ? ' is-ok' : ''}`}>{l.total}</span>
                    </div>
                    <div className="snap__crit">
                      {CRIT.map((k) => (
                        <span key={k.id} title={k.name}><i style={{ ['--w' as string]: l.c[k.id] }} />{k.name}</span>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
              <p className="snap__verdict"><Icon name="check" size={16} weight="bold" /> Rattachée à <b>{scored[0]?.id}</b> : même libellé, même agence, même centre de coût. L’homonyme d’Oujda est écarté par la localisation.</p>
            </li>
          </>}
        </ol>
      )}
      <p className="snap__note mono">Reconnaissance : MobileNet v2 (TensorFlow.js), dans votre navigateur · Noms : Wikidata · Catalogue et lignes SAP fictifs</p>
    </div>
  )
}
