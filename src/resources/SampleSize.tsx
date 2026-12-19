import { useState } from 'react'
import { fmt } from '../lib/util'
import { Range, Seg } from '../demos/ui'

// Combien de personnes interroger ? Taille d'échantillon pour une proportion,
// avec correction pour population finie. Et l'inverse : quelle précision pour n réponses.

const Z = { '90': 1.645, '95': 1.96, '99': 2.576 } as const
type Conf = keyof typeof Z

export default function SampleSize() {
  const [margin, setMargin] = useState(5)
  const [conf, setConf] = useState<Conf>('95')
  const [pop, setPop] = useState(2000)
  const [p, setP] = useState(50)
  const [rate, setRate] = useState(30)
  const z = Z[conf], pp = p / 100, e = margin / 100
  const n0 = (z * z * pp * (1 - pp)) / (e * e)
  const n = Math.ceil(n0 / (1 + (n0 - 1) / pop))
  const send = Math.ceil(n / (rate / 100))
  const people = Math.min(400, Math.round((n / pop) * 400))

  return (
    <div className="ss">
      <div className="ss__q">
        <p>Je veux connaître une proportion <b>à ±{margin} points près</b>, avec <b>{conf} % de confiance</b>, dans une population de <b>{fmt(pop)}</b> personnes.</p>
      </div>
      <div className="demo__controls demo__controls--grid">
        <Range label="Précision souhaitée (marge d’erreur)" value={margin} min={1} max={15} unit=" pts" onChange={setMargin} />
        <Range label="Taille de la population" value={pop} min={50} max={100000} step={50} onChange={setPop} />
        <Range label="Proportion attendue (50 % si inconnue)" value={p} min={5} max={95} unit=" %" onChange={setP} />
        <Range label="Taux de réponse attendu" value={rate} min={5} max={100} step={5} unit=" %" onChange={setRate} />
        <div className="ctl"><span>Niveau de confiance</span>
          <Seg label="Niveau de confiance" value={conf} onChange={setConf} options={[{ id: '90', label: '90 %' }, { id: '95', label: '95 %' }, { id: '99', label: '99 %' }]} /></div>
      </div>
      <div className="ss__res">
        <div className="ss__big"><b>{fmt(n)}</b><span>réponses nécessaires</span></div>
        <div className="ss__big ss__big--alt"><b>{fmt(send)}</b><span>personnes à solliciter (taux de réponse de {rate} %)</span></div>
      </div>
      <div className="ss__dots" role="img" aria-label={`${fmt(n)} répondants sur ${fmt(pop)}`}>
        {Array.from({ length: 400 }, (_, i) => <i key={i} className={i < people ? 'is-on' : ''} />)}
      </div>
      <p className="ss__exp">
        En clair : si vous obtenez {fmt(n)} réponses et que 62 % disent oui, la vraie proportion dans toute la population est entre {62 - margin} % et {62 + margin} %, et vous vous tromperez une fois sur {conf === '90' ? 10 : conf === '95' ? 20 : 100} au plus.
        {pop > 20000 ? ' Au-delà de 20 000 personnes, la taille de la population ne change presque plus rien : c’est la précision qui coûte.' : ' Sur une petite population, la correction pour population finie réduit nettement le nombre de réponses nécessaires.'}
      </p>
      <p className="ss__warn">Attention : ce calcul suppose un échantillon tiré au hasard. Un questionnaire auquel seuls les plus motivés répondent est biaisé, quelle que soit sa taille.</p>
    </div>
  )
}
