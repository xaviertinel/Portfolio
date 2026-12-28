// ────────────────────────────────────────────────────────────────
//  Outils : leur nom, sans logo.
// ────────────────────────────────────────────────────────────────

export type ToolKey =
  | 'python' | 'pandas' | 'sklearn' | 'numpy' | 'jupyter' | 'sql' | 'powerbi' | 'excel' | 'tableau'
  | 'react' | 'typescript' | 'javascript' | 'git' | 'plotly' | 'd3' | 'vite' | 'api' | 'scipy'

export const tools: Record<ToolKey, string> = {
  python: 'Python', pandas: 'pandas', sklearn: 'scikit-learn', numpy: 'NumPy', scipy: 'SciPy', jupyter: 'Jupyter', sql: 'SQL', plotly: 'Plotly',
  d3: 'D3.js', react: 'React', typescript: 'TypeScript', javascript: 'JavaScript', vite: 'Vite', git: 'Git', powerbi: 'Power BI', excel: 'Excel', tableau: 'Tableau', api: 'API REST',
}

/** Chemin public, compatible avec la base de déploiement (/Portfolio/ sur GitHub Pages). */
export const pub = (p: string) => (/^https?:/.test(p) ? p : `${import.meta.env.BASE_URL}${p}`)
