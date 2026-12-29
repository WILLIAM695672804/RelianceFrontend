import { Link } from 'react-router-dom';
import Footer from '../components/layout/Footer';
import CarteCameroun from '../components/vitrine/CarteCameroun';
import Icone from '../components/vitrine/Icone';
import { Bandeau, Bouton, Boutons, Carte, Ecran, Ouverture, Photo, Points, Portrait, Section } from '../components/vitrine/Elements';
import type { NomIcone } from '../components/vitrine/dessins';
import { VITRINE } from '../config/vitrine';

const METIERS: { nom: string; icone: NomIcone; vers: string }[] = [
  { nom: 'Plomberie', icone: 'robinet', vers: '/depannage-maintenance' },
  { nom: 'GPS et tracking', icone: 'gps', vers: '/installation-securite' },
  { nom: 'Maçonnerie', icone: 'truelle', vers: '/depannage-maintenance' },
  { nom: 'Ponts et routes', icone: 'pont', vers: '/depannage-maintenance' },
  { nom: 'Études et plans', icone: 'compas', vers: '/depannage-maintenance' },
];

const CHIFFRES = [
  ['9', 'métiers dans la même application'], ['5', 'techniciens proposés au maximum'],
  ['4', 'moyens de paiement acceptés'], ['0', 'franc à payer pour vous inscrire'],
];

const PAIEMENT: { titre: string; texte: string; icone: NomIcone; c1?: string; c2?: string }[] = [
  { titre: 'Vous payez', texte: "Dans l'application, avant l'intervention.", icone: 'portefeuille', c1: '#ffffff', c2: '#ffc9a3' },
  { titre: 'Reliance garde', texte: 'La somme est bloquée. Personne ne peut la retirer.', icone: 'cadenas', c1: '#17161f' },
  { titre: 'Vous validez', texte: 'Vous contrôlez le travail, puis vous confirmez.', icone: 'coche' },
  { titre: 'Il est payé', texte: "L'argent arrive sur le compte du technicien.", icone: 'envoi', c1: '#ffffff', c2: '#ffc9a3' },
];

const Home = () => (
  <>
    <Ouverture
      accueil image="electricien-boitier-large" alt="Un électricien casqué répare un boîtier" cadrage="36% 50%" cadrageTel="33% 50%"
      tailleTitre={60} tailleTitreTel={42} titre={<>Une panne ?<br />Un bon technicien.</>}
      complement={(
        <div className="vt-encoche">
          <div className="vt-encoche-texte"><Icone nom="cadenas" taille={36} /><p>Argent bloqué<br />jusqu'à votre accord</p></div>
          <Bouton vers="/depannage-maintenance" variante="pale">En savoir plus</Bouton>
        </div>
      )}
    >
      <p>À Yaoundé, Reliance vous met en relation avec un professionnel vérifié. Vous payez quand le travail est validé.</p>
      <Boutons>
        <Bouton vers="/inscription/client">Trouver un technicien</Bouton>
        <Bouton vers="/inscription/technicien" variante="blanc">Devenir technicien</Bouton>
      </Boutons>
    </Ouverture>

    <Section conteneur="vt-conteneur--haut">
      <div className="vt-duo vt-duo--gauche">
        <Portrait accueil />
        <div className="vt-pile">
          <h2 className="vt-h2">Des professionnels que nous avons vérifiés un par un.</h2>
          <p className="vt-texte">Avant sa première mission, chaque technicien prouve son identité et ses compétences. Ensuite, ce sont vos avis qui parlent.</p>
          <Points textes={["Pièce d'identité et photo contrôlées", 'Compétences examinées par notre équipe', 'Notes et avis visibles avant de choisir']} />
          <Boutons><Bouton vers="/depannage-maintenance" variante="noir">Comment ça marche</Bouton></Boutons>
        </div>
      </div>
    </Section>

    <Section fond="gris">
      <div className="vt-pile vt-pile--large">
        <div className="vt-entete-section">
          <h2 className="vt-h2">Choisissez votre intervention</h2>
          <Link className="vt-lien" to="/candidats#metiers">Voir les métiers</Link>
        </div>
        <div className="vt-grille vt-grille--3 vt-grille--images">
          <Carte haute vers="/depannage-maintenance" image="technicienne-tableau" alt="Une technicienne travaille sur un tableau électrique" titre="Dépannage" texte="Eau, électricité, froid" />
          <Carte haute vers="/installation-securite" image="camera" alt="Une caméra peinte au pochoir sur un mur" titre="Sécurité" texte="Caméras, alarmes, accès" />
          <Carte haute vers="/depannage-maintenance" image="carte-electronique" alt="Une main répare une carte électronique" titre="Informatique" texte="Ordinateurs, réseau, téléphones" />
        </div>
      </div>
      <div className="vt-metiers">
        {METIERS.map((m) => <Link key={m.nom} to={m.vers}><Icone nom={m.icone} taille={52} />{m.nom}</Link>)}
      </div>
    </Section>

    <Section conteneur="vt-conteneur--chiffres">
      <ul className="vt-grille vt-chiffres">
        {CHIFFRES.map(([n, texte]) => <li key={texte}><span><span className="vt-chiffre">{n}</span></span>{texte}</li>)}
      </ul>
    </Section>

    <Section fond="sombre" conteneur="vt-conteneur--court">
      <div className="vt-duo vt-duo--pays">
        <div className="vt-pile">
          <h2 className="vt-h2 vt-h2--geant">Yaoundé et Douala.<br />Proches de vous.</h2>
          <p className="vt-texte vt-texte--grand">Chaque technicien indique les quartiers où il se déplace. Vous ne voyez que ceux qui peuvent venir chez vous.</p>
          <Boutons>
            <Bouton vers="/inscription/client">Trouver dans mon quartier</Bouton>
            <Bouton vers="/contact" variante="contour">Proposer un quartier</Bouton>
          </Boutons>
        </div>
        <CarteCameroun sombre />
      </div>
    </Section>

    <Section fond="orange">
      <div className="vt-pile vt-pile--large">
        <div className="vt-duo vt-duo--titre">
          <h2 className="vt-h2">Votre argent ne bouge pas tant que le travail n'est pas validé.</h2>
          <p className="vt-texte">Mobile Money, Orange Money, carte bancaire ou virement : la règle est la même.</p>
        </div>
        <ol className="vt-grille vt-grille--4 vt-etapes">
          {PAIEMENT.map((e) => (
            <li key={e.titre}>
              <div className={`vt-hexagone${e.icone === 'cadenas' ? ' vt-hexagone--blanc' : ''}`}><Icone nom={e.icone} taille={40} c1={e.c1} c2={e.c2} /></div>
              <div><h3>{e.titre}</h3><p className="vt-texte vt-texte--petit">{e.texte}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </Section>

    <Section fond="gris">
      <div className="vt-grille">
        <div className="vt-profil vt-coupe vt-revele">
          <div className="vt-profil-visuel"><div className="vt-vitrine-ecran vt-vitrine-ecran--profil"><Ecran image="app-technicien" alt="Tableau de bord du technicien dans l'application" /></div></div>
          <div className="vt-profil-textes">
            <h3>Vous êtes technicien ?</h3>
            <p className="vt-texte">Des demandes proches de chez vous, vos horaires, et un paiement déjà réservé avant de commencer.</p>
            <Bouton vers="/inscription/technicien">Rejoindre Reliance</Bouton>
          </div>
        </div>
        <div className="vt-profil vt-coupe vt-revele">
          <div className="vt-profil-visuel"><Photo image="equipe-table" alt="Une équipe au travail autour d'une table" cadrage="50% 45%" /></div>
          <div className="vt-profil-textes">
            <h3>Vous êtes une entreprise ?</h3>
            <p className="vt-texte">Un seul tableau de bord pour suivre les interventions de tous vos sites et de votre équipe.</p>
            <Bouton vers="/entreprises">Voir les solutions</Bouton>
          </div>
        </div>
      </div>
    </Section>

    <Bandeau fond="gris" titre={<>Une panne ?<br /><span className="vt-insecable">Décrivez-la</span> maintenant.</>} texte="L'inscription est gratuite pour les clients.">
      <Bouton vers="/inscription/client" variante="blanc-orange">Trouver un technicien</Bouton>
      {VITRINE.application && <a className="vt-bouton vt-bouton--contour" href={VITRINE.application}>Télécharger l'application</a>}
    </Bandeau>
    <Footer fond="orange" />
  </>
);

export default Home;
