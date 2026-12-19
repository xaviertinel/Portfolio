// ────────────────────────────────────────────────────────────────
//  Client du modèle Timestral-5M (Mistral AI), exécuté dans un Web
//  Worker avec onnxruntime-web (WebGPU si possible, sinon WASM).
//  Le worker et le port JS viennent de mrfakename/sketch-a-series-webgpu
//  (Apache 2.0) : voir public/sketch/NOTICE. Le modèle (21 Mo) n'est
//  téléchargé qu'au premier appel.
// ────────────────────────────────────────────────────────────────

export type Quantiles = Float32Array[] // 21 niveaux × h pas
export type TResult = { q: Quantiles; ms: number } | null
export type TStatus = { state: 'idle' | 'loading' | 'ready' | 'error'; backend: string; ms: number | null }

export const LEVELS = [0.01, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 0.99]

let worker: Worker | null = null
let status: TStatus = { state: 'idle', backend: '', ms: null }
const subs = new Set<(s: TStatus) => void>()
const waiters = new Map<number, (r: TResult) => void>()
let inFlight: number | null = null
let queued: { id: number; y: number[]; h: number } | null = null
let seq = 0

function set(p: Partial<TStatus>) { status = { ...status, ...p }; subs.forEach((f) => f(status)) }

function boot() {
  if (worker) return
  set({ state: 'loading' })
  worker = new Worker(`${import.meta.env.BASE_URL}sketch/worker.js`, { type: 'module' })
  worker.onmessage = ({ data: m }) => {
    if (m.type === 'ready') set({ state: 'ready', backend: m.backend })
    else if (m.type === 'fatal') set({ state: 'error' })
    else if (m.type === 'result') { set({ ms: m.ms }); settle(m.id, { q: m.q, ms: m.ms }) }
    else if (m.type === 'stale' || m.type === 'error') settle(m.id, null)
  }
  worker.onerror = () => set({ state: 'error' })
}

function send(j: { id: number; y: number[]; h: number }) { inFlight = j.id; worker!.postMessage({ type: 'forecast', ...j }) }
function settle(id: number, v: TResult) {
  waiters.get(id)?.(v); waiters.delete(id)
  if (inFlight === id) { inFlight = null; if (queued) { const j = queued; queued = null; send(j) } }
}

/** Une requête à la fois ; une plus récente remplace celle qui attend encore. */
export function forecast(y: number[], h: number): Promise<TResult> {
  boot()
  return new Promise((resolve) => {
    const id = ++seq
    waiters.set(id, resolve)
    if (inFlight) {
      if (queued) { waiters.get(queued.id)?.(null); waiters.delete(queued.id) }
      queued = { id, y, h }
    } else send({ id, y, h })
  })
}

export function warm() { boot() }
export function onStatus(f: (s: TStatus) => void) { subs.add(f); f(status); return () => { subs.delete(f) } }
export const supported = () => typeof Worker !== 'undefined' && typeof WebAssembly !== 'undefined'
