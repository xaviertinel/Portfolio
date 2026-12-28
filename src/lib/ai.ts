/**
 * Passerelle IA du site.
 *
 * Une clé d'API ne doit jamais vivre dans le code d'un site statique : n'importe quel visiteur
 * pourrait la lire. Le site appelle donc un petit relais (voir /worker/ai-proxy.js, à déployer
 * sur Cloudflare Workers) qui, lui, détient la clé. Tant que VITE_AI_PROXY_URL n'est pas défini,
 * aiAvailable() renvoie false et chaque fonctionnalité utilise sa version locale, sans IA.
 */
const URL_ = import.meta.env.VITE_AI_PROXY_URL as string | undefined

export const aiAvailable = () => !!URL_

export type AiMessage = { role: 'user' | 'assistant'; content: string }

export async function askAI(opts: { system: string; messages: AiMessage[]; maxTokens?: number; task?: string }): Promise<string> {
  if (!URL_) throw new Error('IA non configurée')
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system: opts.system, messages: opts.messages, max_tokens: opts.maxTokens ?? 700, task: opts.task ?? 'chat' }),
  })
  if (!r.ok) throw new Error(`IA indisponible (${r.status})`)
  const data = await r.json() as { text?: string }
  return data.text ?? ''
}
