// Recommandations de livres, gardées en privé chez Supabase.
const URL_ = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? 'https://ovyoduyuaziifaxmcdzk.supabase.co'
const KEY_ = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? 'sb_publishable_MdG78GIB6fmsA1_kh1IWWg_kvh1zLXj'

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

/** Recommandation de livre, enregistrée en privé (voir supabase/book_recos.sql). */
export async function sendBookReco(message: string): Promise<void> {
  const r = await fetch(`${URL_}/rest/v1/rpc/book_reco_add`, {
    method: 'POST',
    headers: { apikey: KEY_, Authorization: `Bearer ${KEY_}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_message: message, p_token: myToken() }),
  })
  if (!r.ok) throw new Error(`Envoi impossible (${r.status})`)
}
