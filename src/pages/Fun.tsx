import { Link } from 'react-router-dom'
import MathGame from '../demos/MathGame'

// Vrais dos des livres de l'étagère. Les cinq premiers tiennent sur un téléphone.
const SPINES = ['fondation', 'baise-moi', 'communion', 'bullshit-jobs', 'la-liberation-animale', 'the-planiverse', 'antifragile', 'risibles-amours', 'parasyte', 'urbanisme', 'frankenstein', 'steak-machine', 'la-voie-du-tablier', 'the-promised-neverland']

/** La boîte à idées : trois papiers au-dessus d'une boîte bleue. */
function IdeaBox() {
  return (
    <svg viewBox="0 0 640 260" className="fcover__box" aria-hidden="true">
      <g className="fcover__p" style={{ ['--i' as string]: 0 }}><rect x="176" y="62" width="92" height="104" rx="5" fill="#fff" transform="rotate(-10 222 114)" /><text x="222" y="130" textAnchor="middle" fontSize="58" fontWeight="600" fill="#2546d4" transform="rotate(-10 222 114)">?</text></g>
      <g className="fcover__p" style={{ ['--i' as string]: 1 }}><rect x="272" y="26" width="98" height="130" rx="5" fill="#fff" /><circle cx="321" cy="74" r="25" fill="#e8b21a" /><path d="M311 94h20v11h-20Z" fill="#e8b21a" /><path d="M311 111h20M315 118h12" stroke="#2b2c30" strokeWidth="4" strokeLinecap="round" /></g>
      <g className="fcover__p" style={{ ['--i' as string]: 2 }}><rect x="374" y="58" width="92" height="104" rx="5" fill="#fff" transform="rotate(9 420 110)" /><path d="m396 124 14-22 13 13 20-28" fill="none" stroke="#2546d4" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" transform="rotate(9 420 110)" /></g>
      <path d="M170 134h300l20 30H150Z" fill="#1b33a8" /><rect x="222" y="142" width="196" height="11" rx="5.5" fill="#0f2070" />
      <rect x="150" y="158" width="340" height="110" fill="#2546d4" /><path d="M262 198h116M284 218h72" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
    </svg>
  )
}

/** Fun : Math Rush sur tout l'écran, puis la bibliothèque et la boîte à idées. */
export default function Fun() {
  return (
    <div className="page fun">
      <h1 className="sr-only">Fun</h1>
      <section className="shell fcovers">
        <div className="fcover__game"><MathGame /></div>
        <Link to="/bibliotheque" className="fcover">
          <span className="fcover__books" aria-hidden="true">
            {SPINES.map((s) => <img key={s} src={`${import.meta.env.BASE_URL}livres/${s}-dos.webp`} alt="" decoding="async" />)}
          </span>
          <b>Bibliothèque</b><span>Mes livres préférés</span>
        </Link>
        <Link to="/idees" className="fcover">
          <IdeaBox />
          <b>Boîte à idées</b><span>Donnez-moi une idée</span>
        </Link>
      </section>
    </div>
  )
}
