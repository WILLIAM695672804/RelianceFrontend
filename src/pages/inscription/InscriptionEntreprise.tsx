import Inscription from '../../components/vitrine/Inscription';
import { EcranEcrou } from '../../components/vitrine/Elements';

const SECTEURS = [
  { valeur: '', libelle: 'Sélectionnez...' },
  { valeur: 'Hôtellerie', libelle: 'Hôtellerie, restauration' },
  { valeur: 'Immobilier', libelle: 'Immobilier, gestion locative' },
  { valeur: 'Commerce', libelle: 'Commerce, distribution' },
  { valeur: 'Industrie', libelle: 'Industrie, production' },
  { valeur: 'Bureaux', libelle: 'Bureaux, tertiaire' },
  { valeur: 'Autre', libelle: 'Autre' },
];

/** Une entreprise dispose, côté serveur, du même espace qu'une agence. */
const InscriptionEntreprise = () => (
  <Inscription
    titre="Inscription entreprise"
    intro="Accédez à notre réseau de techniciens certifiés pour la maintenance de vos installations."
    visuel={<EcranEcrou image="app-carte" alt="Carte des techniciens proches dans l'application" />}
    champs={[
      { nom: 'companyName', api: 'agency_name', libelle: "Nom de l'entreprise", indication: 'Nom de votre société', autoComplete: 'organization' },
      { nom: 'contactName', api: 'name', libelle: 'Nom du contact', indication: 'Votre nom complet', autoComplete: 'name' },
      { nom: 'email', libelle: 'E-mail professionnel', type: 'email', indication: 'contact@entreprise.com', autoComplete: 'email' },
      { nom: 'phone', libelle: 'Téléphone', type: 'tel', indication: '+237 6XX XXX XXX', autoComplete: 'tel' },
      { nom: 'address', libelle: 'Adresse du siège', indication: 'Ville, quartier, rue...', autoComplete: 'street-address' },
      { nom: 'sector', api: 'description', libelle: "Secteur d'activité", options: SECTEURS },
    ]}
    donnees={(v) => ({ name: v.contactName, role: 'agence', agency_name: v.companyName, address: v.address, description: v.sector })}
    bouton="Créer mon compte entreprise"
    destination="/agence/dashboard"
  />
);

export default InscriptionEntreprise;
