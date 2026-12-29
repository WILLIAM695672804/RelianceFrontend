import Footer from '../components/layout/Footer';
import { Bandeau, Bouton, Boutons, Ouverture, Photo, Section } from '../components/vitrine/Elements';
import { VITRINE } from '../config/vitrine';

const PHOTOS = [
  { image: 'entretien', alt: "Deux femmes discutent autour d'une table", cadrage: '70% 40%' },
  { image: 'equipe-table', alt: "Une équipe au travail autour d'une table", cadrage: '50% 50%' },
  { image: 'plan-de-travail', alt: 'Des mains annotent un plan de travail', cadrage: '60% 50%' },
];

const Equipe = () => (
  <>
    <Ouverture voile hauteur={620} tailleTitre={72} image="plan-de-travail" alt="Des mains annotent un plan de travail" cadrageTel="78% 50%" titre="Équipe">
      <p>Une équipe engagée pour fournir des services techniques de qualité.</p>
      <Boutons><Bouton vers="/qui-sommes-nous">Qui sommes-nous</Bouton></Boutons>
    </Ouverture>
    {VITRINE.equipe.length > 0 && (
      <Section>
        <div className="vt-pile vt-pile--large">
          <h2 className="vt-h2">Les personnes derrière Reliance</h2>
          <div className="vt-grille vt-grille--4">
            {VITRINE.equipe.map((m) => (
              <div key={m.nom} className="vt-equipier"><img src={m.photo} alt={`Portrait de ${m.nom}`} loading="lazy" /><h3 className="vt-h3">{m.nom}</h3><p className="vt-texte vt-texte--moyen">{m.fonction}</p></div>
            ))}
          </div>
        </div>
      </Section>
    )}
    <Section fond="gris">
      <div className="vt-pile vt-pile--large">
        <h2 className="vt-h2">Au travail, ensemble</h2>
        <div className="vt-grille vt-grille--3 vt-grille--images">
          {PHOTOS.map((p) => <div key={p.image} className="vt-cadre-photo vt-cadre-photo--bas vt-revele"><Photo {...p} /></div>)}
        </div>
      </div>
    </Section>
    <Bandeau fond="gris" titre="Une question pour l'équipe ?" texte="Nous vous répondrons rapidement."><Bouton vers="/contact" variante="blanc-orange">Nous contacter</Bouton></Bandeau>
    <Footer fond="orange" />
  </>
);

export default Equipe;
