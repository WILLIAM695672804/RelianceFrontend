import Footer from '../components/layout/Footer';
import { Bandeau, Bouton, Boutons, Carte, Ecran, Ouverture, Photo, Portrait, Section } from '../components/vitrine/Elements';

const ETAPES = [
  { titre: "1. Demande d'intervention", image: 'app-demande', alt: "Choix du type de problème dans l'application", texte: 'Décrivez votre problème technique via notre plateforme. Notre système identifie automatiquement les techniciens qualifiés disponibles dans votre zone géographique et vous propose les meilleurs profils.' },
  { titre: '2. Vérification et validation', image: 'app-techniciens', alt: 'Liste des techniciens proposés', texte: "Chaque technicien est vérifié : compétences techniques, références professionnelles, antécédents et certifications. Nous garantissons la qualité de chaque intervenant pour votre tranquillité d'esprit." },
  { titre: '3. Intervention sur site', image: 'app-suivi', alt: 'Suivi du technicien en route', texte: "Le technicien se rend à votre domicile ou sur votre site professionnel. L'intervention est suivie en temps réel via la plateforme. Vous êtes informé à chaque étape du processus de réparation." },
  { titre: '4. Suivi et garantie', image: 'app-validation', alt: "Validation des travaux dans l'application", texte: "Après l'intervention, vous évaluez le technicien. Reliance offre une garantie sur les travaux réalisés et assure un suivi pour s'assurer de votre entière satisfaction." },
];

const DepannageMaintenance = () => (
  <>
    <Ouverture image="technicienne-tableau-large" alt="Une technicienne travaille sur un tableau électrique" cadrage="100% 50%" cadrageTel="84% 50%" titre="Dépannage et maintenance technique">
      <p>Eau, électricité, froid, informatique : trouvez un technicien vérifié près de chez vous.</p>
      <Boutons><Bouton vers="/devenir-membre">Devenir membre</Bouton></Boutons>
    </Ouverture>
    <Section conteneur="vt-conteneur--court vt-conteneur--cartes">
      <div className="vt-grille">
        <Carte vers="/devenir-membre" image="electricien-boitier" alt="Un électricien casqué répare un boîtier" cadrage="40% 20%" titre="Intervention rapide sur site" texte="Nos techniciens sont prêts à intervenir pour tous vos besoins urgents." />
        <Carte vers="/devenir-membre" image="carte-electronique-large" alt="Une main répare une carte électronique" cadrage="70% 50%" titre="Maintenance préventive pour votre tranquillité" texte="Évitez les pannes coûteuses grâce à nos plans de maintenance réguliers." />
      </div>
    </Section>
    <Section>
      <div className="vt-duo">
        <Portrait />
        <div className="vt-pile">
          <h2 className="vt-h2">Pour vos besoins urgents, un dépannage rapide et fiable</h2>
          <p className="vt-texte">Vous avez une panne électrique, une fuite d'eau ou un problème de climatisation ? Vous ne savez pas vers quel technicien vous tourner ? Reliance est là pour vous. Nous mettons à votre disposition un réseau de techniciens certifiés, disponibles pour intervenir rapidement.</p>
          <p className="vt-texte">Souhaitez-vous profiter de notre réseau de professionnels qualifiés ? Devenez membre Reliance et bénéficiez d'interventions garanties.</p>
          <Boutons><Bouton vers="/devenir-membre" variante="noir">Devenir membre</Bouton></Boutons>
        </div>
      </div>
    </Section>
    <Section fond="gris">
      <div className="vt-duo">
        <div className="vt-pile">
          <h2 className="vt-h2">Une démarche structurée</h2>
          <p className="vt-texte">Le dépannage et la maintenance recouvrent l'ensemble des actions destinées à résoudre vos problèmes techniques rapidement et efficacement. Loin d'être anodin, trouver le bon technicien est crucial pour la sécurité et le confort de votre domicile ou entreprise.</p>
          <p className="vt-texte">La démarche Reliance est claire, structurée et transparente. Notre objectif est de vous faciliter la tâche en vous connectant directement avec des professionnels vérifiés et compétents.</p>
        </div>
        <div className="vt-cadre-photo vt-revele"><Photo image="plan-de-travail" alt="Des mains annotent un plan de travail" cadrage="60% 50%" /></div>
      </div>
    </Section>
    <Section fond="sombre">
      <div className="vt-pile vt-pile--large">
        <h2 className="vt-h2">Comment fonctionne le dépannage via Reliance ?</h2>
        <div className="vt-grille vt-grille--4">
          {ETAPES.map((e) => (
            <div key={e.titre} className="vt-etape-service">
              <div className="vt-vitrine-ecran vt-vitrine-ecran--etape"><Ecran image={e.image} alt={e.alt} /></div>
              <h3>{e.titre}</h3>
              <p className="vt-texte vt-texte--petit">{e.texte}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>
    <Bandeau fond="sombre" titre={<>Une panne ?<br /><span className="vt-insecable">Décrivez-la</span> maintenant.</>} texte="L'inscription est gratuite pour les clients."><Bouton vers="/inscription/client" variante="blanc-orange">Trouver un technicien</Bouton></Bandeau>
    <Footer fond="orange" />
  </>
);

export default DepannageMaintenance;
