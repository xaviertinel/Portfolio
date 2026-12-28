// Une vraie page par adresse : sans elle, GitHub Pages répond 404 et le lien n'a pas d'aperçu quand on le partage.
// Usage : node scripts-pages.mjs (après la compilation, lancé par scripts-deploy-ghpages.sh)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const SITE = 'https://xaviertinel.github.io/Portfolio'
const base = readFileSync('dist/index.html', 'utf8')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
/** Valeur d'un champ texte, entre guillemets simples ou doubles. */
const field = (block, name) => block.match(new RegExp(`\\b${name}: (?:"([^"]*)"|'([^']*)')`))?.slice(1).find((x) => x !== undefined)

const pages = [
  ['projets/index', 'Projets'], ['articles/index', 'Articles'], ['ressources/index', 'Ressources'], ['a-propos', 'À propos'],
  ['cv', 'CV'], ['contact', 'Contact'], ['fun', 'Fun'], ['bibliotheque', 'Bibliothèque'], ['idees', 'Boîte à idées'], ['mentions-legales', 'Mentions légales'],
].map(([path, title]) => ({ path, title }))

const add = (dir, file, key, text) => {
  for (const block of readFileSync(file, 'utf8').split(/\n  \{/).slice(1)) {
    const id = field(block, key), title = field(block, 'title')
    if (id && title) pages.push({ path: `${dir}/${id}`, title, text: field(block, text) })
  }
}
add('projets', 'src/data/projects.ts', 'slug', 'tagline')
add('articles', 'src/data/articles.ts', 'slug', 'summary')
add('ressources', 'src/data/resources.ts', 'id', 'note')

for (const { path, title, text } of pages) {
  const url = `${SITE}/${path.replace(/\/index$/, '/')}`
  const image = `partage/${path.split('/').pop()}.jpg`
  let html = base
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)} · Xav portfolio</title>`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
  if (text) html = html.replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, `$1${esc(text)}`)
  let extra = `<meta property="og:url" content="${url}" />\n    <link rel="canonical" href="${url}" />\n  `
  if (existsSync(`dist/${image}`)) extra += `  <meta property="og:image" content="${SITE}/${image}" />\n    <meta name="twitter:card" content="summary_large_image" />\n  `
  html = html.replace('</head>', `  ${extra}</head>`)
  mkdirSync(dirname(`dist/${path}`), { recursive: true })
  writeFileSync(`dist/${path}.html`, html)
}
console.log(`${pages.length} pages écrites`)
