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
  | 'sncf' | 'aeroport' | 'idfm' | 'arkema' | 'eaulyon'
  | 'francetravail' | 'mines' | 'stanford' | 'polytechnique' | 'princeton' | 'sorbonne' | 'microsoft' | 'python'

export type Org = { name: string; logo?: string; h?: number; url: string; crop?: number; multiply?: boolean }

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
  // Logos servis par Wikimedia (domaine public ou fichiers de Wikipédia), pas redistribués ici.
  francetravail: { name: 'France Travail', logo: 'https://upload.wikimedia.org/wikipedia/fr/8/8d/France-travail-2023.svg', h: 1.2, url: 'https://www.francetravail.fr' },
  mines: { name: 'Mines Paris', logo: "https://upload.wikimedia.org/wikipedia/commons/3/3e/Logo_de_l%27%C3%89cole_nationale_sup%C3%A9rieure_des_mines_de_Paris.png", h: 1.1, crop: 1.48, url: 'https://www.minesparis.psl.eu' },
  stanford: { name: 'Stanford University', logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b5/Seal_of_Leland_Stanford_Junior_University.svg', h: 1.4, url: 'https://www.stanford.edu' },
  polytechnique: { name: 'École polytechnique', logo: 'https://upload.wikimedia.org/wikipedia/fr/2/2a/Polytechnique_logo_2013.svg', h: 1.5, multiply: true, url: 'https://www.polytechnique.edu' },
  princeton: { name: 'Princeton University', logo: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/Princeton_seal.svg', h: 1.4, url: 'https://www.princeton.edu' },
  sorbonne: { name: 'Sorbonne Université', logo: 'https://upload.wikimedia.org/wikipedia/commons/0/0e/Logo_of_Sorbonne_University.svg', h: 1.1, url: 'https://www.sorbonne-universite.fr' },
  microsoft: { name: 'Microsoft', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/25/Microsoft_icon.svg', h: 0.9, url: 'https://learn.microsoft.com' },
  arkema: { name: 'Arkema', logo: 'https://upload.wikimedia.org/wikipedia/commons/e/ef/Arkema.svg', h: 0.5, url: 'https://www.arkema.com/france/fr/' },
  eaulyon: { name: 'Eau Publique du Grand Lyon', url: 'https://www.eaudugrandlyon.com' },
  python: { name: 'Python Software Foundation', logo: 'https://upload.wikimedia.org/wikipedia/commons/c/c3/Python-logo-notext.svg', h: 1.3, url: 'https://www.python.org' },
}

/** Chemin public, compatible avec la base de déploiement (/Portfolio/ sur GitHub Pages). */
export const pub = (p: string) => (/^https?:/.test(p) ? p : `${import.meta.env.BASE_URL}${p}`)
