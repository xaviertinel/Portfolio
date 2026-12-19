/**
 * Relais IA pour le portfolio (Cloudflare Worker).
 *
 * Déploiement :
 *   1. npm create cloudflare@latest ai-proxy  (ou coller ce fichier dans l'éditeur du dashboard)
 *   2. wrangler secret put ANTHROPIC_API_KEY
 *   3. Renseigner ALLOWED_ORIGIN ci-dessous, déployer, puis définir VITE_AI_PROXY_URL au build du site.
 *
 * Le relais garde la clé côté serveur, n'accepte que l'origine du site, plafonne la taille
 * des requêtes et des réponses, et ne journalise aucun message.
 */
const ALLOWED_ORIGIN = 'https://xaviertinel.github.io'
const MODEL = 'claude-haiku-5-5'
const MAX_INPUT_CHARS = 12000

export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    }
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors })
    if (request.method !== 'POST' || request.headers.get('Origin') !== ALLOWED_ORIGIN) {
      return new Response('Forbidden', { status: 403, headers: cors })
    }
    const body = await request.json().catch(() => null)
    if (!body || !Array.isArray(body.messages)) return new Response('Bad request', { status: 400, headers: cors })
    const size = JSON.stringify(body.messages).length + String(body.system ?? '').length
    if (size > MAX_INPUT_CHARS) return new Response('Too large', { status: 413, headers: cors })

    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: Math.min(Number(body.max_tokens) || 600, 1200),
        system: String(body.system ?? ''),
        messages: body.messages.slice(-12).map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content).slice(0, 4000) })),
      }),
    })
    if (!r.ok) return new Response(JSON.stringify({ error: r.status }), { status: 502, headers: { ...cors, 'Content-Type': 'application/json' } })
    const data = await r.json()
    const text = (data.content ?? []).filter((c) => c.type === 'text').map((c) => c.text).join('')
    return new Response(JSON.stringify({ text }), { headers: { ...cors, 'Content-Type': 'application/json' } })
  },
}
