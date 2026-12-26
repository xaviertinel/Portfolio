// ────────────────────────────────────────────────────────────────
//  Mur de pixels : stockage partagé (Supabase, voir supabase/pixels.sql).
//  Lecture publique. Écriture par la fonction pixel_put, qui tient pour
//  chaque visiteur une réserve de pixels qui se recharge avec le temps.
// ────────────────────────────────────────────────────────────────

export const COLS = 256
export const ROWS = 160
/** Réserve de pixels par visiteur, et temps pour en regagner un. */
export const STOCK = 10
export const REGEN = 30_000

/** Seize couleurs : celles du site, puis une palette vive et lisible. */
export const PALETTE = [
  '#2b2c30', '#6b6963', '#bdbab2', '#ffffff',
  '#2546d4', '#7fa0ff', '#12a594', '#3fa66a',
  '#a6d96a', '#e8b21a', '#ff8a3d', '#d93b3b',
  '#ff7aa2', '#8e5cd9', '#8a5a3c', '#f1e4c8',
]

export type Pixel = { x: number; y: number; c: number; updated_at: string }

const URL_ = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? 'https://ovyoduyuaziifaxmcdzk.supabase.co'
const KEY_ = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? 'sb_publishable_MdG78GIB6fmsA1_kh1IWWg_kvh1zLXj'

async function sb(path: string, init?: RequestInit) {
  const r = await fetch(`${URL_}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: KEY_, Authorization: `Bearer ${KEY_}`, 'Content-Type': 'application/json', ...(init?.headers || {}) },
  })
  if (!r.ok) {
    const body = await r.text().catch(() => '')
    throw new Error(body.includes('plus de pixels') ? 'plus de pixels' : `Mur indisponible (${r.status})`)
  }
  return r.status === 204 ? null : r.json()
}

/** Le mur entier : une lettre par case (0 à f pour la couleur, « . » pour vide). */
export async function fetchBoard(): Promise<{ b: string; t: string | null }> {
  return (await sb('rpc/pixel_board', { method: 'POST', body: '{}' })) as { b: string; t: string | null }
}

/** Les cases changées depuis `since` (1 000 au plus par appel). */
export async function fetchSince(since: string): Promise<Pixel[]> {
  return (await sb(`pixels?select=x,y,c,updated_at&updated_at=gt.${encodeURIComponent(since)}&order=updated_at.asc&limit=1000`)) as Pixel[]
}

const KEY = 'xt:pixels:token'
function myToken() {
  let t = ''
  try { t = localStorage.getItem(KEY) || '' } catch { /* bloqué */ }
  if (t.length < 16) {
    t = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
    try { localStorage.setItem(KEY, t) } catch { /* bloqué */ }
  }
  return t
}

/** Pixels restants dans la réserve du visiteur (nombre à virgule : la recharge est continue). */
export async function fetchStock(): Promise<number> {
  return ((await sb('rpc/pixel_stock', { method: 'POST', body: JSON.stringify({ p_token: myToken() }) })) as { left: number }).left
}

export async function putPixel(x: number, y: number, c: number): Promise<{ left: number; t: string }> {
  return (await sb('rpc/pixel_put', { method: 'POST', body: JSON.stringify({ p_x: x, p_y: y, p_c: c, p_token: myToken() }) })) as { left: number; t: string }
}
