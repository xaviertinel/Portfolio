import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** Icônes gardées aussi en `bold` et en `fill`. Même liste que Heavy dans src/components/Icon.tsx. */
const HEAVY = ['ArrowRight', 'Check', 'Microphone', 'Stop', 'Play', 'PaperPlaneTilt', 'Feather', 'Ghost', 'Lightbulb', 'BookOpen', 'Sword']

/** Chaque icône Phosphor contient ses six graisses. On ne publie que celles que le site affiche. */
function lightIcons(): Plugin {
  return {
    name: 'icones-legeres',
    apply: 'build',
    transform(code, id) {
      const name = id.match(/@phosphor-icons\/react\/dist\/defs\/(\w+)\.es\.js/)?.[1]
      if (!name) return
      const drop = HEAVY.includes(name) ? 'thin' : 'thin|bold|fill'
      const out = code.replace(new RegExp(`\\n  \\[\\n    "(?:${drop})",[\\s\\S]*?\\n  \\],?(?=\\n)`, 'g'), '')
      if (out === code) this.warn(`${name} : graisses non retirées, le format de Phosphor a changé`)
      return { code: out, map: null }
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  // Le site est servi à la racine (Cloudflare Pages)
  base: '/',
  plugins: [react(), lightIcons()],
})
