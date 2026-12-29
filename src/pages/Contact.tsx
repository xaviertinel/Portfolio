import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ContactForm } from '../components/ContactForm'
import { SplitTitle } from '../components/Motion'
import { Kwh } from '../game/Game'
import { Fluent } from '../components/Fluent'

/** Une question, un message, et l'e-mail s'ouvre déjà écrit. */
export default function Contact() {
  const [params] = useSearchParams()
  const [hi, setHi] = useState(0)

  // La main fait coucou une fois à l'arrivée, juste après le titre.
  useEffect(() => { const id = window.setTimeout(() => setHi((n) => n + 1), 900); return () => window.clearTimeout(id) }, [])

  return (
    <div className="page contact">
      <section className="shell rel ct">
        <Kwh id="contact" style={{ top: 0, right: '4%' }} />
        <div className="ct__hello">
          <SplitTitle className="ct__title" delay={0.3}>Écrivez-moi.</SplitTitle>
          <button type="button" className="ct__wave" aria-label="Faire coucou" onClick={() => setHi((n) => n + 1)}><span key={hi} className={hi ? 'is-hi' : ''}><Fluent name="wave" size={96} /></span></button>
        </div>
        <ContactForm subject={params.get('sujet') ?? ''} />
      </section>
    </div>
  )
}
