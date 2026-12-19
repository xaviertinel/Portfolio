import { si } from './simpleIcons'

// ────────────────────────────────────────────────────────────────
//  LOGOS : outils (icônes Simple Icons, CC0, ou fichiers de public/logos)
//  et organisations (fichiers de public/logos, issus de Wikimedia Commons).
// ────────────────────────────────────────────────────────────────

export type ToolKey =
  | 'python' | 'pandas' | 'sklearn' | 'numpy' | 'jupyter' | 'sql' | 'powerbi' | 'excel' | 'tableau'
  | 'react' | 'typescript' | 'javascript' | 'git' | 'plotly' | 'd3' | 'vite' | 'api' | 'scipy'

export type Tool = { label: string; url?: string; svg?: { path: string; hex: string }; img?: string; text?: string }

const fromSi = (k: keyof typeof si, url: string, label?: string): Tool => ({ label: label ?? si[k].title, url, svg: { path: si[k].path, hex: si[k].hex } })

export const tools: Record<ToolKey, Tool> = {
  python: fromSi('python', 'https://www.python.org'),
  pandas: fromSi('pandas', 'https://pandas.pydata.org'),
  sklearn: fromSi('sklearn', 'https://scikit-learn.org'),
  numpy: fromSi('numpy', 'https://numpy.org'),
  scipy: fromSi('scipy', 'https://scipy.org'),
  jupyter: fromSi('jupyter', 'https://jupyter.org'),
  sql: fromSi('postgresql', 'https://www.postgresql.org', 'SQL'),
  plotly: fromSi('plotly', 'https://plotly.com/python/'),
  d3: fromSi('d3', 'https://d3js.org', 'D3.js'),
  react: fromSi('react', 'https://react.dev'),
  typescript: fromSi('typescript', 'https://www.typescriptlang.org'),
  javascript: fromSi('javascript', 'https://developer.mozilla.org/fr/docs/Web/JavaScript', 'JavaScript'),
  vite: fromSi('vite', 'https://vite.dev'),
  git: fromSi('git', 'https://git-scm.com'),
  powerbi: { label: 'Power BI', url: 'https://www.microsoft.com/fr-fr/power-platform/products/power-bi', img: 'logos/powerbi.svg' },
  excel: { label: 'Excel', url: 'https://www.microsoft.com/fr-fr/microsoft-365/excel', img: 'logos/excel.svg' },
  tableau: { label: 'Tableau', url: 'https://www.tableau.com/fr-fr', img: 'logos/tableau.png' },
  api: { label: 'API REST', text: '{ }' },
}

export type OrgKey =
  | 'edf' | 'enedis' | 'cre' | 'onee' | 'bearingpoint' | 'edfps' | 'centralesupelec' | 'escp' | 'sciencespo'
  | 'sncf' | 'aeroport' | 'idfm'

export type Org = { name: string; logo?: string; h?: number; url: string }

export const orgs: Record<OrgKey, Org> = {
  edf: { name: 'EDF', logo: 'logos/edf.svg', h: 1.15, url: 'https://www.edf.fr' },
  enedis: { name: 'Enedis', logo: 'logos/enedis.png', h: 0.8, url: 'https://www.enedis.fr' },
  cre: { name: 'Commission de régulation de l’énergie', logo: 'logos/cre.svg', h: 0.95, url: 'https://www.cre.fr' },
  onee: { name: 'ONEE', logo: 'logos/onee.png', h: 1.9, url: 'https://www.one.org.ma' },
  bearingpoint: { name: 'BearingPoint', logo: 'logos/bearingpoint.svg', h: 0.8, url: 'https://www.bearingpoint.com/fr-fr/' },
  edfps: { name: 'EDF power solutions', logo: 'logos/edf-power-solutions.svg', h: 1.3, url: 'https://www.edf-powersolutions.com' },
  centralesupelec: { name: 'CentraleSupélec', logo: 'logos/centralesupelec.svg', h: 1.6, url: 'https://www.centralesupelec.fr' },
  escp: { name: 'ESCP Business School', logo: 'logos/escp.png', h: 0.9, url: 'https://escp.eu' },
  sciencespo: { name: 'Sciences Po', logo: 'logos/sciencespo.svg', h: 0.75, url: 'https://www.sciencespo.fr' },
  sncf: { name: 'SNCF Réseau', logo: 'logos/sncf-reseau.svg', h: 1.1, url: 'https://www.sncf-reseau.com' },
  aeroport: { name: 'Aéroport de La Réunion Roland Garros', logo: 'logos/aeroport-reunion.svg', h: 1.3, url: 'https://www.reunion.aeroport.fr' },
  idfm: { name: 'Île-de-France Mobilités', logo: 'logos/idfm.png', h: 1.1, url: 'https://www.iledefrance-mobilites.fr' },
}

/** Chemin public, compatible avec la base de déploiement (/Portfolio/ sur GitHub Pages). */
export const pub = (p: string) => `${import.meta.env.BASE_URL}${p}`
