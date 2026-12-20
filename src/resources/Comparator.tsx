import { useState } from 'react'
import { fmt } from '../lib/util'
import { Icon, type IconName } from '../components/Icon'

// Comparateur d'énergie : une quantité, des équivalents du quotidien.
// Ordres de grandeur arrondis (ADEME, RTE, constructeurs), pour se représenter les choses.

const UNITS: { id: string; k: number }[] = [
  { id: 'Wh', k: 0.001 }, { id: 'kWh', k: 1 }, { id: 'MWh', k: 1e3 }, { id: 'GWh', k: 1e6 }, { id: 'TWh', k: 1e9 },
  { id: 'MJ', k: 1 / 3.6 }, { id: 'kcal', k: 0.001163 }, { id: 'tep', k: 11630 }, { id: 'litres d’essence', k: 8.9 }, { id: 'm³ de gaz', k: 10.5 },
]
const EQ: { n: string; icon: IconName; kwh: number; unit: string; src: string }[] = [
  { n: 'recharges de smartphone', icon: 'mobile', kwh: 0.018, unit: 'recharge', src: 'Batterie de 15 Wh, pertes du chargeur comprises' },
  { n: 'heures de vélo à 100 W', icon: 'bike', kwh: 0.1, unit: 'heure', src: 'Effort soutenu d’un cycliste amateur' },
  { n: 'heures de télévision', icon: 'tv', kwh: 0.1, unit: 'heure', src: 'Téléviseur LED de 100 W' },
  { n: 'baguettes de pain (en calories)', icon: 'bread', kwh: 0.81, unit: 'baguette', src: '250 g, environ 700 kcal' },
  { n: 'cycles de lave-linge à 40 °C', icon: 'washer', kwh: 0.8, unit: 'cycle', src: 'Lave-linge récent, programme standard' },
  { n: 'douches de 5 minutes', icon: 'shower', kwh: 1.5, unit: 'douche', src: '40 litres chauffés de 25 °C, pertes comprises' },
  { n: 'km en voiture électrique', icon: 'car', kwh: 0.17, unit: 'km', src: 'Citadine électrique, recharge comprise' },
  { n: 'jours de consommation d’un foyer', icon: 'home', kwh: 4600 / 365, unit: 'jour', src: 'Foyer français moyen, environ 4,6 MWh par an' },
  { n: 'années d’un panneau solaire de 400 W', icon: 'solar', kwh: 480, unit: 'an', src: '1 200 kWh par kWc et par an en moyenne en France' },
  { n: 'années d’une éolienne de 3 MW', icon: 'wind', kwh: 3000 * 8760 * 0.22, unit: 'an', src: 'Facteur de charge de 22 %, moyenne française 2024' },
  { n: 'heures d’un réacteur de 1 300 MW', icon: 'atom', kwh: 1.3e6, unit: 'heure', src: 'À pleine puissance' },
  { n: 'jours de consommation de la France', icon: 'globe', kwh: 449e9 / 365 / 1, unit: 'jour', src: '449 TWh consommés en 2024 (RTE)' },
]

export default function Comparator() {
  const [v, setV] = useState('10')
  const [u, setU] = useState('kWh')
  const n = parseFloat(v.replace(',', '.').replace(/\s/g, ''))
  const kwh = (isNaN(n) ? 0 : n) * (UNITS.find((x) => x.id === u)?.k ?? 1)
  const log = Math.log10(Math.max(1e-3, kwh))

  const show = (x: number) => x >= 1e9 ? `${fmt(x / 1e9, 1)} milliard${x >= 2e9 ? 's' : ''}` : x >= 1e6 ? `${fmt(x / 1e6, 1)} million${x >= 2e6 ? 's' : ''}` : x >= 100 ? fmt(x) : x >= 1 ? fmt(x, 1) : x >= 0.01 ? fmt(x, 2) : '< 0,01'

  return (
    <div className="cmp">
      <div className="cmp__in">
        <input className="field mono cmp__num" value={v} onChange={(e) => setV(e.target.value)} inputMode="decimal" aria-label="Quantité" />
        <select className="field" value={u} onChange={(e) => setU(e.target.value)} aria-label="Unité">{UNITS.map((x) => <option key={x.id}>{x.id}</option>)}</select>
        <span className="mono cmp__eq">= {kwh >= 1e6 ? `${fmt(kwh / 1e6, 2)} GWh` : kwh >= 1e3 ? `${fmt(kwh / 1e3, 2)} MWh` : `${fmt(kwh, kwh < 10 ? 3 : 1)} kWh`}</span>
      </div>
      <input type="range" className="cmp__slider" min={-3} max={11} step={0.05} value={log} aria-label="Échelle logarithmique"
        onChange={(e) => { const k = 10 ** +e.target.value; const unit = k >= 1e9 ? 'TWh' : k >= 1e6 ? 'GWh' : k >= 1e3 ? 'MWh' : k >= 1 ? 'kWh' : 'Wh'; const f = UNITS.find((x) => x.id === unit)!.k; setU(unit); setV(fmt(k / f, k / f < 10 ? 2 : 0)) }} />
      <p className="mono cmp__scale"><span>1 Wh</span><span>1 kWh</span><span>1 MWh</span><span>1 GWh</span><span>100 TWh</span></p>
      <ul className="cmp__grid" style={{ ['--n' as string]: Math.ceil(EQ.length / Math.ceil(EQ.length / 6)) }}>
        {EQ.map((e) => {
          const x = kwh / e.kwh
          const dim = x < 0.01 || x > 1e10
          return (
            <li key={e.n} className={`cmp__card${dim ? ' is-dim' : ''}${x >= 1 && x < 1000 ? ' is-sweet' : ''}`} title={e.src}>
              <span className="cmp__icon"><Icon name={e.icon} size={24} weight="duotone" /></span>
              <b>{show(x)}</b>
              <span>{e.n}</span>
            </li>
          )
        })}
      </ul>
      <p className="cmp__note">Ordres de grandeur arrondis, pour se représenter les quantités. Survolez une carte pour l’hypothèse retenue.</p>
    </div>
  )
}
