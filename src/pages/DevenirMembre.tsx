import { Link } from 'react-router-dom';
import Footer from '../components/layout/Footer';
import Icone from '../components/vitrine/Icone';
import { Bouton, Boutons, Ouverture, Points, Section } from '../components/vitrine/Elements';
import type { NomIcone } from '../components/vitrine/dessins';

interface Profil { titre: string; texte: string; vers: string; icone: NomIcone; c1: string; c2: string; ton: string; bouton?: 'blanc' | 'blanc-orange' }
const PROFILS: Profil[] = [
  { titre: 'Je suis un client', vers: '/inscription/client', icone: 'personne', c1: '#ffffff', c2: '#17161f', ton: 'orange', bouton: 'blanc-orange', texte: "Découvrez nos ressources pour trouver les meilleurs techniciens pour vos besoins de dépannage, d'installation ou de maintenance !" },
  { titre: 'Je suis technicien', vers: '/inscription/technicien', icone: 'cle', c1: '#ffffff', c2: '#ff9a52', ton: 'sombre', bouton: 'blanc', texte: "Notre plateforme est ouverte toute l'année pour accueillir les techniciens, électriciens, plombiers, installateurs et professionnels techniques dans leur recherche de missions et de clients." },
  { titre: 'Je suis une agence', vers: '/inscription/agence', icone: 'agence', c1: '#2b2a36', c2: '#ff6b00', ton: 'gris', texte: 'Vous gérez une équipe de techniciens ? Inscrivez votre agence et gérez vos techniciens, suivez les interventions et développez votre activité.' },
  { titre: 'Je suis une entreprise', vers: '/inscription/entreprise', icone: 'poste', c1: '#2b2a36', c2: '#ff6b00', ton: 'pale', texte: 'Votre entreprise a besoin de gérer ses interventions techniques internes ? Inscrivez-vous pour accéder à notre réseau de techniciens certifiés.' },
];

const DevenirMembre = () => (
  <>
    <Ouverture hauteur={660} image="technicien-cle-large" alt="Un technicien souriant, une clé à la main" cadrage="100% 50%" cadrageTel="82% 50%" titre="Je souhaite m'inscrire">
      <p>Si vous êtes nouveau, bienvenue ! Vous pouvez créer un compte pour accéder à des avantages tels que le suivi de vos interventions, l'historique de votre compte et bien plus encore.</p>
      <div className="vt-pile vt-pile--serree">
        <p className="vt-deja">J'ai déjà un compte</p>
        <Boutons><Bouton vers="/connexion" variante="blanc">Connectez-vous maintenant</Bouton></Boutons>
      </div>
    </Ouverture>
    <Section conteneur="vt-conteneur--court">
      <div className="vt-pile vt-pile--large">
        <h2 className="vt-h2">Choisissez votre profil</h2>
        <div className="vt-grille">
          {PROFILS.map((p) => (
            <div key={p.vers} className={`vt-choix vt-choix--${p.ton} vt-coupe`}>
              <div><Icone nom={p.icone} taille={56} c1={p.c1} c2={p.c2} /><h3>{p.titre}</h3><p className="vt-texte vt-texte--moyen">{p.texte}</p></div>
              <Link to={p.vers} className={`vt-bouton${p.bouton ? ` vt-bouton--${p.bouton}` : ''}`} aria-label={`Je m'enregistre : ${p.titre.toLowerCase()}`}>Je m'enregistre</Link>
            </div>
          ))}
        </div>
      </div>
    </Section>
    <Section fond="gris">
      <div className="vt-duo vt-duo--haut vt-duo--offre">
        <h2 className="vt-h2">Les avantages d'un compte</h2>
        <Points textes={['Présélection des techniciens selon le descriptif de vos besoins', 'Vérification préalable des qualifications et certifications des techniciens', 'Accès à la liste de nos techniciens partenaires certifiés', 'Suivi en temps réel de vos interventions et garantie de satisfaction']} />
      </div>
    </Section>
    <Footer fond="gris" />
  </>
);

export default DevenirMembre;
