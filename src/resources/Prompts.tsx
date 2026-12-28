import { useState, type CSSProperties } from 'react'
import { Sources } from '../components/Back'
import { Solar, type SolarName } from '../components/Solar'
import { FAMILIES } from '../data/promptTests'
import { useT } from '../lib/i18n'

// Les deux fichiers à télécharger, ce qui marche selon la demande, puis la méthode.
const FILES: { icon: SolarName; title: string; text: string; href: string }[] = [
  { icon: 'doc', title: 'Rapport de recherche', text: 'Tous les résultats, avec des prompts à copier', href: 'skill-prompt/rapport-prompt.pdf' },
  { icon: 'magic', title: 'Skill pour IA', text: 'Votre IA applique ces techniques toute seule', href: 'skill-prompt/ameliorer-un-prompt.skill' },
]
const TAB: Record<string, SolarName> = { textes: 'pen', calculs: 'calc', formats: 'grid', documents: 'doc' }
const METHOD: { icon: SolarName; n: string; text: string }[] = [
  { icon: 'users', n: '250+', text: 'agents IA, un par essai, sans voir les autres' },
  { icon: 'pen', n: '135', text: 'variantes, comparées à la demande brute' },
  { icon: 'check', n: '8 146', text: 'réponses, notées par du code ou à l’aveugle' },
  { icon: 'layers', n: '2', text: 'modèles IA, réflexion cachée comprise dans le coût' },
]
const VERDICT = { oui: 'À faire', choix: 'Selon le besoin', non: 'À éviter' } as const

export default function Prompts() {
  const { t, lang } = useT()
  const [fam, setFam] = useState(0)
  const f = FAMILIES[fam]
  return (
    <div className="pmt">
      <div className="pmt__files">
        {FILES.map((x) => <a key={x.href} href={import.meta.env.BASE_URL + x.href} download><Solar name={x.icon} size={40} /><span><b>{x.title}</b><span>{x.text}</span></span><Solar name="download" size={26} /></a>)}
      </div>

      <section aria-labelledby="pmt-1">
        <h2 id="pmt-1">Ce qui marche selon la demande</h2>
        <div className="pmt__tabs" role="group" aria-label={t('Type de demande')}>
          {FAMILIES.map((x, i) => <button key={x.id} type="button" aria-pressed={fam === i} onClick={() => setFam(i)}><Solar name={TAB[x.id] ?? 'doc'} size={22} /><span>{x.name}</span></button>)}
        </div>
        <p className="pmt__note">{f.note}</p>
        <div className="pmt__t" role="table" aria-label={t(f.name)}>
          <div className="pmt__r pmt__r--h" role="row"><span role="columnheader">Technique</span><span role="columnheader">Résultat sur 10</span><span role="columnheader">Coût en tokens</span></div>
          {f.rows.map((x) => (
            <div key={f.id + x.n} className={`pmt__r is-${x.v}`} role="row">
              <span role="cell"><b>{x.n}</b><em>{VERDICT[x.v]}</em></span>
              <span role="cell" className="pmt__b"><i style={{ '--w': `${x.r * 10}%` } as CSSProperties} />{f.base > 0 && f.base < 10 && <u style={{ left: `${f.base * 10}%` }} />}<b data-no-tr>{lang === 'en' ? x.r : String(x.r).replace('.', ',')}</b></span>
              <span role="cell" className="pmt__c" data-no-tr>{x.c > 0 ? '+' : '−'}{Math.abs(x.c)} %</span>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="pmt-2">
        <h2 id="pmt-2">Méthodologie agentique</h2>
        <ul className="pmt__m">{METHOD.map((m) => <li key={m.text}><Solar name={m.icon} size={30} /><b data-no-tr>{m.n}</b><span>{m.text}</span></li>)}</ul>
      </section>

      <Sources>
        <p>À savoir : les essais ont été menés en décembre 2026, en français, sur deux modèles de la famille Claude. ChatGPT et Gemini n’ont pas été testés.</p>
        <p>Le coût compare chaque technique à la même demande sans technique. Le détail des essais et des notes est dans le rapport de recherche.</p>
      </Sources>
    </div>
  )
}
