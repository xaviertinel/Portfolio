// ────────────────────────────────────────────────────────────────
//  Livre d'or : stockage.
//  • Par défaut, les pages sont gardées dans ce navigateur (localStorage).
//  • Si VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY sont définis au build,
//    le livre devient partagé (table et fonction : supabase/guestbook.sql).
//  Chaque page porte un jeton secret connu de son seul auteur :
//  on peut effacer ses pages, jamais celles des autres.
// ────────────────────────────────────────────────────────────────

export type Op =
  | { k: 'stroke'; tool: 'pen' | 'marker' | 'glow' | 'rainbow' | 'eraser'; color: string; size: number; pts: number[] }
  | { k: 'text'; x: number; y: number; text: string; color: string; size: number; font: 'hand' | 'serif' | 'mono' }
  | { k: 'sticker'; x: number; y: number; s: string; size: number; rot: number }
  | { k: 'image'; x: number; y: number; w: number; h: number; src: string }

export type Entry = { id: string; name: string; date: string; ops: Op[]; paper: string; mine?: boolean }

// Projet Supabase « portfolio-livre-d-or ». La clé « publishable » est faite pour
// être publique : la sécurité repose sur les droits de la base (supabase/guestbook.sql),
// pas sur le secret de cette clé. Les variables d'environnement restent prioritaires.
const URL_ = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? 'https://ovyoduyuaziifaxmcdzk.supabase.co'
const KEY_ = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? 'sb_publishable_MdG78GIB6fmsA1_kh1IWWg_kvh1zLXj'
export const shared = Boolean(URL_ && KEY_)

const LOCAL = 'xt:guestbook'
const MINE = 'xt:guestbook:mine'

function readMine(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(MINE) || '{}') } catch { return {} }
}
function writeMine(m: Record<string, string>) {
  try { localStorage.setItem(MINE, JSON.stringify(m)) } catch { /* plein ou bloqué */ }
}
const token = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')

/** Première page, écrite par moi. */
export const SEED: Entry[] = [{
  id: 'seed-xavier', name: 'Xavier', date: '2026-12-19', paper: '#f7f3e8',
  ops: [
    { k: 'text', x: 40, y: 80, text: 'Bienvenue dans mon livre d’or !', color: '#1c35a5', size: 30, font: 'hand' },
    { k: 'text', x: 40, y: 130, text: 'Dessinez, écrivez, collez une image :', color: '#1a1a1a', size: 20, font: 'hand' },
    { k: 'text', x: 40, y: 160, text: 'chaque page reste à son auteur.', color: '#1a1a1a', size: 20, font: 'hand' },
    { k: 'sticker', x: 470, y: 90, s: '⚡', size: 54, rot: -0.2 },
    { k: 'stroke', tool: 'marker', color: '#e8b21a', size: 10, pts: [40, 190, 120, 186, 200, 192, 300, 186, 380, 190] },
    { k: 'stroke', tool: 'pen', color: '#2546d4', size: 3, pts: [120, 520, 160, 470, 200, 520, 240, 470, 280, 520, 320, 470, 360, 520] },
    { k: 'text', x: 120, y: 570, text: '50 Hz, et tout va bien.', color: '#2546d4', size: 18, font: 'mono' },
    { k: 'sticker', x: 450, y: 640, s: '🌱', size: 46, rot: 0.15 },
    { k: 'text', x: 360, y: 760, text: 'Xavier', color: '#1a1a1a', size: 26, font: 'hand' },
  ],
}]

async function sb(path: string, init?: RequestInit) {
  const r = await fetch(`${URL_}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: KEY_!, Authorization: `Bearer ${KEY_}`, 'Content-Type': 'application/json', Prefer: 'return=representation', ...(init?.headers || {}) },
  })
  if (!r.ok) throw new Error(`Livre d’or indisponible (${r.status})`)
  return r.status === 204 ? null : r.json()
}

export async function listEntries(): Promise<Entry[]> {
  const mine = readMine()
  let rows: Entry[] = []
  if (shared) {
    const data = (await sb('guestbook?select=id,name,date:created_at,ops,paper&order=created_at.desc&limit=200')) as Entry[]
    rows = data.map((e) => ({ ...e, date: e.date.slice(0, 10) }))
  } else {
    try { rows = JSON.parse(localStorage.getItem(LOCAL) || '[]') } catch { rows = [] }
  }
  return [...rows.map((e) => ({ ...e, mine: Boolean(mine[e.id]) })), ...SEED]
}

export async function addEntry(e: Omit<Entry, 'id' | 'date' | 'mine'>): Promise<Entry> {
  const t = token()
  let saved: Entry
  if (shared) {
    const [row] = (await sb('rpc/guestbook_add', { method: 'POST', body: JSON.stringify({ p_name: e.name, p_ops: e.ops, p_paper: e.paper, p_token: t }) })) as Entry[]
    saved = { ...row, date: row.date.slice(0, 10) }
  } else {
    saved = { ...e, id: `local-${Date.now()}`, date: new Date().toISOString().slice(0, 10) }
    const rows = JSON.parse(localStorage.getItem(LOCAL) || '[]') as Entry[]
    localStorage.setItem(LOCAL, JSON.stringify([saved, ...rows].slice(0, 60)))
  }
  const mine = readMine(); mine[saved.id] = t; writeMine(mine)
  return { ...saved, mine: true }
}

export async function removeEntry(id: string): Promise<void> {
  const mine = readMine()
  const t = mine[id]
  if (!t) throw new Error('Cette page ne vous appartient pas.')
  if (shared) await sb('rpc/guestbook_remove', { method: 'POST', body: JSON.stringify({ p_id: id, p_token: t }) })
  else {
    const rows = JSON.parse(localStorage.getItem(LOCAL) || '[]') as Entry[]
    localStorage.setItem(LOCAL, JSON.stringify(rows.filter((r) => r.id !== id)))
  }
  delete mine[id]; writeMine(mine)
}
