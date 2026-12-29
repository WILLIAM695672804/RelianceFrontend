import Footer from '../components/layout/Footer';
import Icone from '../components/vitrine/Icone';
import { Bandeau, Bouton, Boutons, Ouverture, Portrait, Section } from '../components/vitrine/Elements';
import type { NomIcone } from '../components/vitrine/dessins';

const PRINCIPES: { id: string; titre: string; icone: NomIcone; texte: string }[] = [
  { id: 'mission', titre: 'Notre mission', icone: 'envoi', texte: "Connecter les clients aux techniciens qualifiés en Afrique Centrale grâce à une plateforme fiable, sécurisée et accessible. Nous facilitons l'accès aux services techniques de qualité pour tous." },
  { id: 'vision', titre: 'Notre vision', icone: 'oeil', texte: 'Devenir la référence incontournable en Afrique Centrale pour la mise en relation entre clients et professionnels techniques, en offrant un service complet qui va au-delà du simple dépannage.' },
  { id: 'valeurs', titre: 'Nos valeurs', icone: 'coeur', texte: 'Respect, transparence, qualité et responsabilité. Chaque intervention réalisée via Reliance est guidée par ces principes fondamentaux pour garantir la satisfaction de tous.' },
];

const QuiSommesNous = () => (
  <>
    <Ouverture voile image="entretien" alt="Deux femmes discutent autour d'une table" cadrage="50% 40%" cadrageTel="96% 40%" titre={<>Qui <span className="vt-insecable">sommes-nous</span> ?</>}>
      <p>Reliance est une plateforme innovante née en Afrique Centrale avec la mission de transformer la manière dont les clients trouvent et engagent des techniciens qualifiés.</p>
      <Boutons><Bouton vers="/equipe">Voir l'équipe</Bouton></Boutons>
    </Ouverture>
    <Section>
      <div className="vt-duo">
        <Portrait />
        <div className="vt-pile">
          <h2 className="vt-h2">Un réseau de confiance</h2>
          <p className="vt-texte">Notre objectif est de créer un écosystème fiable et transparent qui profite à tous : clients, techniciens et entreprises.</p>
          <p className="vt-texte">Reliance souhaite avant tout développer un réseau de confiance entre ses membres et ses partenaires, afin de rendre le processus de recherche de techniciens plus transparent, équitable et simple.</p>
          <p className="vt-texte">Nous désirons ainsi aider à créer une communauté au sein de laquelle tous pourront partager leur expérience, poser des questions et suggérer des pistes de solutions.</p>
        </div>
      </div>
    </Section>
    <Section fond="sombre">
      <div className="vt-pile vt-pile--large">
        <h2 className="vt-h2">Ce qui nous guide</h2>
        <div className="vt-grille vt-grille--valeurs">
          {PRINCIPES.map((p) => (
            <div key={p.id} id={p.id} className="vt-atout">
              <Icone nom={p.icone} taille={48} c1="#ffffff" c2="#ff9a52" />
              <h3 className="vt-h3">{p.titre}</h3>
              <p className="vt-texte vt-texte--moyen">{p.texte}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>
    <Bandeau fond="sombre" titre="Rejoignez Reliance." texte="Clients, techniciens, agences et entreprises : chacun a son espace.">
      <Bouton vers="/devenir-membre" variante="blanc-orange">Devenir membre</Bouton>
      <Bouton vers="/contact" variante="contour">Nous contacter</Bouton>
    </Bandeau>
    <Footer fond="orange" />
  </>
);

export default QuiSommesNous;
