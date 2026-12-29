import Inscription from '../../components/vitrine/Inscription';
import { EcranEcrou } from '../../components/vitrine/Elements';

const InscriptionAgence = () => (
  <Inscription
    titre="Inscription agence"
    intro="Inscrivez votre agence pour gérer vos équipes de techniciens et développer votre activité."
    visuel={<EcranEcrou image="app-agence" alt="Tableau de bord d'une agence dans l'application" />}
    champs={[
      { nom: 'agencyName', api: 'agency_name', libelle: "Nom de l'agence", indication: 'Nom de votre société', autoComplete: 'organization' },
      { nom: 'adminName', api: 'name', libelle: 'Administrateur', indication: 'Nom du responsable', autoComplete: 'name' },
      { nom: 'email', libelle: 'E-mail professionnel', type: 'email', indication: 'contact@agence.com', autoComplete: 'email' },
      { nom: 'phone', libelle: 'Téléphone', type: 'tel', indication: '+237 6XX XXX XXX', autoComplete: 'tel' },
      { nom: 'address', libelle: 'Adresse du siège', indication: 'Ville, quartier, rue...', entier: true, autoComplete: 'street-address' },
      { nom: 'description', libelle: "Description de l'activité", indication: 'Décrivez vos services et spécialités...', entier: true, multiligne: true, facultatif: true },
    ]}
    donnees={(v) => ({ name: v.adminName, role: 'agence', agency_name: v.agencyName, address: v.address, description: v.description })}
    bouton="Créer mon compte agence"
    destination="/agence/dashboard"
  />
);

export default InscriptionAgence;
