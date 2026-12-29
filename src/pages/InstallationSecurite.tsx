import Footer from '../components/layout/Footer';
import Icone from '../components/vitrine/Icone';
import { Bandeau, Bouton, Boutons, Carte, Ouverture, Photo, Section } from '../components/vitrine/Elements';
import type { NomIcone } from '../components/vitrine/dessins';

const OFFRE: [NomIcone, string][] = [
  ['video', 'Installation de caméras de vidéosurveillance'],
  ['cloche', "Installation de systèmes d'alarme intrusion et incendie"],
  ['cadenas', "Mise en place de contrôle d'accès (badge, biométrie, digicode)"],
  ['cible', 'Installation de systèmes GPS et suivi de véhicule'],
  ['prise', 'Configuration réseau et câblage structuré'],
  ['cle', 'Maintenance préventive et corrective des équipements'],
];

const InstallationSecurite = () => (
  <>
    <Ouverture voile image="camera-large" alt="Une caméra peinte au pochoir sur un mur" cadrage="100% 50%" cadrageTel="86% 50%" titre="Installation et sécurité professionnelle">
      <p>Caméras, alarmes, contrôle d'accès et GPS, installés par des techniciens spécialisés.</p>
      <Boutons><Bouton vers="/devenir-membre">Devenir membre</Bouton></Boutons>
    </Ouverture>
    <Section conteneur="vt-conteneur--court vt-conteneur--cartes">
      <div className="vt-grille">
        <Carte vers="/devenir-membre" image="carte-electronique-large" alt="Une main répare une carte électronique" cadrage="75% 50%" titre="Systèmes de surveillance dernière génération" texte="Protégez vos biens et vos proches avec nos solutions connectées." />
        <Carte vers="/devenir-membre" image="couloir-bureaux" alt="Un couloir de bureaux modernes" cadrage="85% 30%" titre="Expertise en sécurité incendie et accès" texte="Audit, installation et maintenance de vos équipements de sécurité." />
      </div>
    </Section>
    <Section>
      <div className="vt-duo">
        <div className="vt-cadre-photo vt-revele"><Photo image="technicienne-tableau" alt="Une technicienne travaille sur un tableau électrique" cadrage="50% 40%" /></div>
        <div className="vt-pile">
          <h2 className="vt-h2">Dormez tranquille</h2>
          <p className="vt-texte">À l'ère du numérique, la sécurité de votre domicile et de votre entreprise est une priorité. Vous pouvez compter sur notre réseau de techniciens certifiés, spécialistes en installation de systèmes de sécurité, pour un accompagnement complet.</p>
          <p className="vt-texte">L'installation, la configuration et la maintenance de vos équipements, c'est notre affaire !</p>
        </div>
      </div>
    </Section>
    <Section fond="gris">
      <div className="vt-duo">
        <div className="vt-pile">
          <h2 className="vt-h2">Processus simplifié</h2>
          <p className="vt-texte">L'objectif de Reliance est de simplifier le processus complexe d'installation et de mise en service de vos équipements de sécurité. Que ce soit pour votre résidence, votre bureau ou votre site industriel, nos techniciens qualifiés interviennent rapidement et efficacement.</p>
        </div>
        <div className="vt-cadre-photo vt-revele"><Photo image="dossier" alt="Une personne remplit un dossier" cadrage="40% 50%" /></div>
      </div>
    </Section>
    <Section fond="sombre">
      <div className="vt-duo vt-duo--haut vt-duo--offre">
        <div className="vt-pile">
          <h2 className="vt-h2">Notre offre d'accompagnement</h2>
          <p className="vt-texte">En collaboration avec nos techniciens spécialisés en sécurité.</p>
        </div>
        <ul className="vt-lignes vt-lignes--sombre">
          {OFFRE.map(([icone, texte]) => <li key={texte}><Icone nom={icone} taille={40} c1="#ffffff" c2="#ff9a52" />{texte}</li>)}
        </ul>
      </div>
    </Section>
    <Bandeau fond="sombre" titre="Un site à sécuriser ?" texte="Créez votre compte et décrivez votre besoin."><Bouton vers="/devenir-membre" variante="blanc-orange">Devenir membre</Bouton></Bandeau>
    <Footer fond="orange" />
  </>
);

export default InstallationSecurite;
