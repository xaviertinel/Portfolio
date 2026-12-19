import { useState } from 'react'
import { fmt } from '../lib/util'
import { Range } from '../demos/ui'

// Où vont vos 25 centimes ? Décomposition indicative d'une facture
// d'électricité au tarif réglementé (ordres de grandeur 2025, d'après la CRE).

const PARTS = [
  { k: 'energie', n: 'Production d’énergie', s: 0.35, c: 'var(--gold)', d: 'Achat de l’électricité sur les marchés et via l’accès régulé au nucléaire, garanties de capacité comprises.' },
  { k: 'reseau', n: 'Acheminement (TURPE)', s: 0.28, c: 'var(--blue)', d: 'Les réseaux de transport (RTE) et de distribution (Enedis) : lignes, postes, compteurs, dépannage.' },
  { k: 'commerce', n: 'Coûts commerciaux', s: 0.06, c: 'var(--blue-2)', d: 'Facturation, service client, marge du fournisseur.' },
  { k: 'accise', n: 'Accise sur l’électricité', s: 0.13, c: '#8b8f96', d: 'L’ancienne CSPE, rétablie après le bouclier tarifaire.' },
  { k: 'cta', n: 'CTA', s: 0.015, c: '#b8bdc3', d: 'Contribution tarifaire d’acheminement : finance les retraites des agents des industries électriques et gazières.' },
  { k: 'tva', n: 'TVA', s: 0.165, c: '#5b6770', d: '20 % sur l’ensemble, abonnement compris depuis août 2025.' },
]

export default function Bill() {
  const [kwh, setKwh] = useState(4600)
  const [shock, setShock] = useState(false)
  const price = 0.25
  const base = kwh * price
  const parts = PARTS.map((p) => ({ ...p, v: base * p.s * (shock && p.k === 'energie' ? 2 : 1) }))
  const ht = parts.filter((p) => p.k !== 'tva').reduce((a, p) => a + p.v, 0)
  parts.find((p) => p.k === 'tva')!.v = shock ? ht * 0.2 : base * 0.165
  const tot = parts.reduce((a, p) => a + p.v, 0)

  return (
    <div className="bill">
      <div className="demo__controls demo__controls--grid">
        <Range label="Votre consommation annuelle" value={kwh} min={1000} max={15000} step={100} unit=" kWh" onChange={setKwh} />
        <label className="check"><input type="checkbox" checked={shock} onChange={() => setShock((s) => !s)} /><span>Et si le prix de l’énergie doublait ?</span></label>
      </div>
      <div className="bill__bar" role="img" aria-label="Décomposition de la facture">
        {parts.map((p) => <span key={p.k} style={{ flexGrow: p.v, background: p.c }}><em>{fmt((p.v / tot) * 100, 0)} %</em></span>)}
      </div>
      <ul className="bill__list">
        {parts.map((p) => (
          <li key={p.k}>
            <i style={{ background: p.c }} />
            <div><b>{p.n}</b><small>{p.d}</small></div>
            <span className="mono">{fmt(p.v)} €</span>
            <span className="mono bill__c">{fmt((p.v / kwh) * 100, 1)} c/kWh</span>
          </li>
        ))}
      </ul>
      <p className="bill__tot">Total annuel indicatif : <b>{fmt(tot)} €</b>{shock && <> · soit <b>+{fmt(((tot - base) / base) * 100, 0)} %</b> seulement, alors que l’énergie a doublé : le réseau et les taxes amortissent le choc.</>}</p>
      <p className="bill__src">Ordres de grandeur arrondis pour le tarif réglementé option base en 2025, d’après les délibérations de la <a href="https://www.cre.fr" target="_blank" rel="noreferrer">CRE</a>. Abonnement inclus au prorata. À titre pédagogique.</p>
    </div>
  )
}
