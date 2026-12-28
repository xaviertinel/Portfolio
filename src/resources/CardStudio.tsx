import CardMaker from '../components/CardMaker'
import { Solar } from '../components/Solar'

/** Le créateur de carte, puis le skill à télécharger. */
export default function CardStudio() {
  return (
    <>
      <CardMaker />
      <div className="cst">
        <a className="cst__b" href={`${import.meta.env.BASE_URL}skills/carte-de-visite.md`} download="SKILL.md">
          <Solar name="magic" size={40} /><span><b>Skill pour IA</b><span>Votre IA dessine la carte avec ma méthode</span></span><Solar name="download" size={26} />
        </a>
      </div>
    </>
  )
}
