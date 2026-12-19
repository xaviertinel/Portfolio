import { si } from './simpleIcons'

// ────────────────────────────────────────────────────────────────
//  LOGOS : outils (icônes Simple Icons, CC0, ou fichiers de public/logos)
//  et organisations (fichiers de public/logos, issus de Wikimedia Commons).
// ────────────────────────────────────────────────────────────────

export type ToolKey =
  | 'python' | 'pandas' | 'sklearn' | 'numpy' | 'jupyter' | 'sql' | 'powerbi' | 'excel' | 'tableau'
  | 'react' | 'typescript' | 'javascript' | 'git' | 'plotly' | 'd3' | 'vite' | 'api' | 'scipy'

export type Tool = { label: string; svg?: { path: string; hex: string }; img?: string; text?: string }

const fromSi = (k: keyof typeof si, label?: string): Tool => ({ label: label ?? si[k].title, svg: { path: si[k].path, hex: si[k].hex } })

export const tools: Record<ToolKey, Tool> = {
  python: fromSi('python'),
  pandas: fromSi('pandas'),
  sklearn: fromSi('sklearn'),
  numpy: fromSi('numpy'),
  scipy: fromSi('scipy'),
  jupyter: fromSi('jupyter'),
  sql: fromSi('postgresql', 'SQL'),
  plotly: fromSi('plotly'),
  d3: fromSi('d3', 'D3.js'),
  react: fromSi('react'),
  typescript: fromSi('typescript'),
  javascript: fromSi('javascript', 'JavaScript'),
  vite: fromSi('vite'),
  git: fromSi('git'),
  powerbi: { label: 'Power BI', img: 'logos/powerbi.svg' },
  excel: { label: 'Excel', img: 'logos/excel.svg' },
  tableau: { label: 'Tableau', img: 'logos/tableau.png' },
  api: { label: 'API REST', text: '{ }' },
}

export type OrgKey =
  | 'edf' | 'enedis' | 'cre' | 'onee' | 'bearingpoint' | 'edfps' | 'centralesupelec' | 'escp' | 'sciencespo'

export const orgs: Record<OrgKey, { name: string; logo: string; h?: number }> = {
  edf: { name: 'EDF', logo: 'logos/edf.svg', h: 1.15 },
  enedis: { name: 'Enedis', logo: 'logos/enedis.png', h: 0.8 },
  cre: { name: 'Commission de régulation de l’énergie', logo: 'logos/cre.svg', h: 0.95 },
  onee: { name: 'ONEE', logo: 'logos/onee.png', h: 1.9 },
  bearingpoint: { name: 'BearingPoint', logo: 'logos/bearingpoint.svg', h: 0.8 },
  edfps: { name: 'EDF power solutions', logo: 'logos/edf-power-solutions.svg', h: 1.3 },
  centralesupelec: { name: 'CentraleSupélec', logo: 'logos/centralesupelec.svg', h: 1.6 },
  escp: { name: 'ESCP Business School', logo: 'logos/escp.png', h: 0.9 },
  sciencespo: { name: 'Sciences Po', logo: 'logos/sciencespo.svg', h: 0.75 },
}

/** Chemin public, compatible avec la base de déploiement (/Portfolio/ sur GitHub Pages). */
export const pub = (p: string) => `${import.meta.env.BASE_URL}${p}`
