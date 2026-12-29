import Inscription from '../../components/vitrine/Inscription';
import { EcranEcrou } from '../../components/vitrine/Elements';

const InscriptionClient = () => (
  <Inscription
    titre="Inscription client"
    intro="Créez votre compte client pour accéder à notre réseau de techniciens certifiés."
    visuel={<EcranEcrou image="app-accueil" alt="Écran d'accueil de l'application Reliance" />}
    champs={[
      { nom: 'name', libelle: 'Nom complet', indication: 'Entrez votre nom complet', entier: true, autoComplete: 'name' },
      { nom: 'email', libelle: 'Adresse e-mail', type: 'email', indication: 'Entrez votre adresse e-mail', autoComplete: 'email' },
      { nom: 'phone', libelle: 'Téléphone', type: 'tel', indication: 'Ex : +237 6XX XXX XXX', autoComplete: 'tel' },
    ]}
    donnees={(v) => ({ name: v.name, role: 'client' })}
    bouton="Créer mon compte"
    destination="/espace-client/dashboard"
  />
);

export default InscriptionClient;
