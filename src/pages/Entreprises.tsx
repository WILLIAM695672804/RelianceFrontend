import Footer from '../components/layout/Footer';
import Icone from '../components/vitrine/Icone';
import { Bandeau, Bouton, Boutons, Carte, Ecran, EcranEcrou, Ouverture, Points, Section } from '../components/vitrine/Elements';
import type { NomIcone } from '../components/vitrine/dessins';

const ATOUTS: { titre: string; icone: NomIcone; texte: string }[] = [
  { titre: 'Réseau de techniciens', icone: 'personne', texte: "Accédez à des techniciens qualifiés dans toute l'Afrique Centrale." },
  { titre: 'Gestion simplifiée', icone: 'agence', texte: 'Tableau de bord complet pour gérer toutes vos interventions.' },
  { titre: 'Garantie qualité', icone: 'bouclier', texte: 'Certificat de conformité et garantie sur chaque intervention.' },
];
const RAISONS: { titre: string; icone: NomIcone; texte: string }[] = [
  { titre: 'Rapports détaillés', icone: 'rapport', texte: "Photos avant/après, temps d'intervention, matériaux utilisés." },
  { titre: 'Satisfaction garantie', icone: 'cadenas', texte: 'Le paiement est libéré uniquement après validation.' },
  { titre: 'Réactivité', icone: 'horloge', texte: 'Votre demande est transmise aux techniciens disponibles les plus proches.' },
];

const Entreprises = () => (
  <>
    <Ouverture image="couloir-bureaux" alt="Un couloir de bureaux modernes" cadrageTel="62% 50%" titre="Pour les entreprises partenaires">
      <p>Reliance simplifie la gestion de vos interventions techniques, de la demande au rapport final.</p>
      <Boutons><Bouton vers="/inscription/entreprise">Devenir membre</Bouton></Boutons>
    </Ouverture>
    <Section conteneur="vt-conteneur--court vt-conteneur--cartes">
      <div className="vt-grille">
        <Carte vers="/inscription/entreprise" image="entretien" alt="Deux femmes discutent autour d'une table" cadrage="60% 35%" titre="Développez votre activité avec nous" texte="Accédez à un réseau qualifié de professionnels et de clients potentiels." />
        <Carte vers="/inscription/entreprise" image="equipe-table" alt="Une équipe au travail autour d'une table" cadrage="50% 45%" titre="Solutions sur mesure pour votre croissance" texte="Des outils performants pour gérer vos interventions et vos équipes." />
      </div>
    </Section>
    <Section fond="gris">
      <div className="vt-duo">
        <div className="vt-pile">
          <h2 className="vt-h2">Avantages incalculables pour les entreprises partenaires de Reliance</h2>
          <p className="vt-texte">En rejoignant Reliance, votre entreprise bénéficie d'un accès privilégié à un réseau de techniciens vérifiés et qualifiés. Notre plateforme simplifie la gestion de vos interventions techniques avec un suivi en temps réel, un paiement bloqué jusqu'à la fin de l'intervention et une mise en relation basée sur les compétences et la proximité géographique.</p>
          <Boutons><Bouton vers="/inscription/entreprise">Devenir membre</Bouton></Boutons>
        </div>
        <EcranEcrou image="app-agence" alt="Tableau de bord d'une agence dans l'application" />
      </div>
    </Section>
    <Section>
      <div className="vt-grille">
        <div className="vt-encart">
          <h2 className="vt-h2">Pour les entreprises</h2>
          <p className="vt-texte">Reliance offre aux entreprises un certificat de conformité pour chaque intervention réalisée. Ce certificat atteste de la qualité du travail effectué et garantit que le technicien est vérifié et assure un service fiable.</p>
          <Points textes={["Techniciens certifiés, à l'identité vérifiée", 'Suivi en temps réel par GPS', 'Rapports détaillés de chaque intervention']} />
        </div>
        <div className="vt-encart vt-encart--pale">
          <h2 className="vt-h2">Pour vos clients</h2>
          <p className="vt-texte">Vos clients bénéficient d'un service rapide et transparent. Ils peuvent suivre l'avancement de l'intervention en temps réel et évaluer le technicien à la fin de chaque prestation.</p>
          <Points textes={['Transparence totale sur les tarifs', 'Paiement sécurisé par Mobile Money', 'Notation et avis vérifiés']} />
        </div>
      </div>
    </Section>
    <Section fond="sombre">
      <div className="vt-pile vt-pile--large">
        <h2 className="vt-h2">Ce que vous obtenez</h2>
        <div className="vt-grille vt-grille--valeurs">
          {ATOUTS.map((a) => <div key={a.titre} className="vt-atout"><Icone nom={a.icone} taille={48} c1="#ffffff" c2="#ff9a52" /><h3 className="vt-h3">{a.titre}</h3><p className="vt-texte vt-texte--moyen">{a.texte}</p></div>)}
        </div>
      </div>
    </Section>
    <Section>
      <div className="vt-duo">
        <div className="vt-vitrine-ecran"><Ecran image="app-validation" alt="Validation des travaux dans l'application" /></div>
        <div className="vt-pile">
          <h2 className="vt-h2">Confirmation de la qualité de chaque intervention</h2>
          <p className="vt-texte">Chaque intervention réalisée par un technicien Reliance est validée par un système de contrôle qualité. Le client et l'entreprise reçoivent un rapport détaillé avec photos avant/après et évaluation du travail.</p>
          <div className="vt-pile" style={{ gap: 20 }}>
            {RAISONS.map((r) => <div key={r.titre} className="vt-raison"><Icone nom={r.icone} taille={30} /><div><h3>{r.titre}</h3><p className="vt-texte vt-texte--moyen">{r.texte}</p></div></div>)}
          </div>
        </div>
      </div>
    </Section>
    <Bandeau fond="blanc" titre="Devenez entreprise partenaire." texte="Créez votre compte et invitez votre équipe.">
      <Bouton vers="/inscription/entreprise" variante="blanc-orange">Devenir membre</Bouton>
      <Bouton vers="/contact" variante="contour">Nous contacter</Bouton>
    </Bandeau>
    <Footer fond="orange" />
  </>
);

export default Entreprises;
