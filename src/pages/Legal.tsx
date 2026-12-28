import { Link } from 'react-router-dom'
import { SplitTitle } from '../components/Motion'
import { Kwh } from '../game/Game'
import { site } from '../data/site'

const X = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>

/** Mentions légales, données personnelles et crédits, en clair. */
export default function Legal() {
  return (
    <div className="page legal">
      <section className="shell rel">
        <Kwh id="missions" style={{ top: 10, right: '10%' }} />
        <div className="page__head"><SplitTitle className="page__title page__title--md" delay={0.3}>Mentions légales et crédits</SplitTitle></div>
        <div className="legal__grid">
          <section>
            <h2>Qui publie ce site</h2>
            <p>{site.name}, éditeur et directeur de la publication. Site personnel, sans publicité : portfolio, articles, outils et jeux.</p>
            <p>Contact : <a href={`mailto:${site.email}`}>{site.email}</a></p>
          </section>
          <section>
            <h2>Hébergement</h2>
            <p>GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis, +1 877 448 4820.</p>
          </section>
          <section>
            <h2>À savoir</h2>
            <ul>
              <li>Ce site exprime mes idées personnelles, pas celles de mon employeur ni de ses clients</li>
              <li>Les démos utilisent des données publiques, citées, ou fictives, signalées. Aucune donnée de mission n’y figure</li>
              <li>Les entreprises et les marques citées appartiennent à leurs propriétaires. Les citer ne signifie ni partenariat ni caution</li>
              <li>Les outils et les articles donnent des ordres de grandeur, pas un conseil professionnel. Vérifiez avant de décider</li>
              <li>Une erreur, une demande de retrait ? Un e-mail suffit</li>
            </ul>
          </section>
          <section>
            <h2>Vos données</h2>
            <p>Je suis responsable des données reçues par ce site. Elles servent seulement à vous répondre ou à faire marcher la page que vous utilisez.</p>
            <ul>
              <li>Aucun cookie publicitaire, aucune mesure d’audience</li>
              <li>Votre navigateur garde vos réglages : langue, mode jeu, scores</li>
              <li>Page Contact et boîte à idées : « Préparer l’e-mail » ouvre votre messagerie. Rien ne m’arrive tant que vous n’avez pas envoyé l’e-mail</li>
              <li>Recommandation de livre : votre message m’est transmis et reste privé. Il est conservé chez Supabase, avec la seule empreinte d’un code aléatoire qui limite les envois</li>
              <li>Boîte à idées : votre brouillon reste dans votre navigateur</li>
              <li>Carte de visite : ce que vous écrivez reste dans votre navigateur</li>
              <li>Dictée vocale et appareil photo : seulement si vous les lancez. La dictée peut passer par le service vocal de votre navigateur. La photo est analysée sur votre appareil, et le nom de l’objet reconnu est cherché sur Wikidata</li>
              <li>Services externes : certaines pages chargent des fichiers depuis Wikimedia, Wikidata, jsDelivr ou Hugging Face, et l’hébergeur tient des journaux techniques. Ils reçoivent alors votre adresse IP</li>
            </ul>
            <p>Pour consulter, corriger, effacer ce qui vous concerne ou vous opposer à son usage, écrivez-moi. Vous pouvez aussi saisir la <X href="https://www.cnil.fr">CNIL</X>.</p>
          </section>
          <section>
            <h2>Textes, images et code</h2>
            <p>Sauf mention contraire, les textes, dessins et cartes de visite sont de moi : merci de demander avant de les reprendre.</p>
            <ul>
              <li>Photos des articles et des démos : Wikimedia Commons et iNaturalist, auteur et licence indiqués près de l’image ou dans ses crédits</li>
              <li>Images de la boîte à idées : œuvres libres de droits, avec leur titre et leur collection sous l’image</li>
              <li>Icônes : <X href="https://www.figma.com/community/file/1166831539721848736">Solar</X> de 480 Design (<X href="https://creativecommons.org/licenses/by/4.0/deed.fr">CC BY 4.0</X>), <X href="https://github.com/microsoft/fluentui-emoji">Fluent Emoji</X> et Fluent System Icons de Microsoft, <X href="https://phosphoricons.com">Phosphor</X> et <X href="https://lucide-animated.com">lucide-animated</X> (MIT)</li>
              <li>Figures : <X href="https://hairline.lucasmarkes.com">Hairline</X>, de Lucas Marques (MIT)</li>
              <li>Site : React, GSAP (licence standard) et Lenis (MIT)</li>
              <li>Atlas de l’énergie : sources et licences détaillées dans l’atlas, bouton « Sources »</li>
            </ul>
          </section>
        </div>
        <p className="legal__back"><Link to="/" className="link-arrow">Retour à l’accueil →</Link></p>
      </section>
    </div>
  )
}
