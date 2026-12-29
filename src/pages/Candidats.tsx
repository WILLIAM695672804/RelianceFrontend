import Footer from '../components/layout/Footer';
import Icone from '../components/vitrine/Icone';
import { Bandeau, Bouton, Boutons, Carte, Ouverture, Points, Section } from '../components/vitrine/Elements';
import type { NomIcone } from '../components/vitrine/dessins';

const DOMAINES: { nom: string; icone: NomIcone; metiers: string[] }[] = [
  { nom: 'Plomberie', icone: 'robinet', metiers: ['Plombier résidentiel', 'Plombier industriel', 'Installateur sanitaire', 'Technicien en chauffage', 'Spécialiste tuyauterie'] },
  { nom: 'Électricité', icone: 'eclair', metiers: ['Électricien bâtiment', 'Électricien industriel', 'Technicien câblage réseau', 'Installateur solaire', 'Technicien haute tension'] },
  { nom: 'Sécurité et surveillance', icone: 'camera', metiers: ['Installateur caméras de surveillance', 'Technicien alarme', "Spécialiste contrôle d'accès", 'Technicien vidéosurveillance IP'] },
  { nom: 'GPS et tracking', icone: 'gps', metiers: ['Installateur GPS véhicule', 'Technicien géolocalisation', 'Spécialiste gestion de flotte', 'Technicien télématique'] },
  { nom: 'Informatique', icone: 'ordinateur', metiers: ['Technicien maintenance PC', 'Administrateur réseau', 'Technicien support informatique', 'Installateur fibre optique', 'Réparateur smartphones'] },
  { nom: 'Maintenance générale', icone: 'tournevis', metiers: ['Technicien polyvalent', 'Agent de maintenance', 'Climaticien, frigoriste', 'Peintre en bâtiment', 'Menuisier, charpentier'] },
];

const Candidats = () => (
  <>
    <Ouverture image="technicien-cle-large" alt="Un technicien souriant, une clé à la main" cadrage="100% 50%" cadrageTel="82% 50%" tailleTitre={46} tailleTitreTel={34} titre="Devenir technicien Reliance, simple et sécuritaire">
      <div className="vt-sur-sombre">
        <Points couleur="#ffffff" textes={['Nous vérifions et certifions votre profil professionnel', 'Nous vous connectons avec des clients qualifiés', 'Nous garantissons le paiement de vos interventions', 'Nous vous accompagnons dans votre développement']} />
      </div>
      <Boutons><Bouton vers="/devenir-membre">Devenir membre</Bouton></Boutons>
    </Ouverture>
    <Section conteneur="vt-conteneur--court vt-conteneur--cartes">
      <div className="vt-grille">
        <Carte vers="/devenir-membre" image="technicienne-tableau" alt="Une technicienne travaille sur un tableau électrique" cadrage="50% 38%" titre="Rejoignez notre réseau d'experts certifiés" texte="Bénéficiez d'une visibilité accrue et de missions régulières." />
        <Carte vers="/devenir-membre" image="electricien-boitier" alt="Un électricien casqué répare un boîtier" cadrage="40% 20%" titre="Valorisez votre savoir-faire auprès des meilleurs" texte="Travaillez avec des clients sérieux et développez votre carrière." />
      </div>
    </Section>
    <Section>
      <div className="vt-pile vt-pile--large" id="metiers">
        <div className="vt-pile vt-pile--serree">
          <h2 className="vt-h2">Nos domaines d'expertise</h2>
          <p className="vt-texte">Trouvez votre métier et créez votre compte.</p>
        </div>
        <div className="vt-grille vt-grille--3">
          {DOMAINES.map((d) => (
            <div key={d.nom} className="vt-domaine">
              <div>
                <div className="vt-domaine-titre"><Icone nom={d.icone} taille={76} /><h3>{d.nom}</h3></div>
                <ul>{d.metiers.map((m) => <li key={m}>{m}</li>)}</ul>
              </div>
              <Bouton vers="/inscription/technicien" large>Postuler maintenant</Bouton>
            </div>
          ))}
        </div>
      </div>
    </Section>
    <Bandeau fond="blanc" titre="Votre métier est dans la liste ?" texte="Créez votre compte et choisissez vos compétences."><Bouton vers="/inscription/technicien" variante="blanc-orange">Postuler maintenant</Bouton></Bandeau>
    <Footer fond="orange" />
  </>
);

export default Candidats;
