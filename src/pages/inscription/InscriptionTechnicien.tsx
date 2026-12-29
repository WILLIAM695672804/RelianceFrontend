import { useState } from 'react';
import Inscription from '../../components/vitrine/Inscription';
import { Portrait } from '../../components/vitrine/Elements';

/** Valeurs enregistrées côté serveur et partagées avec IdentityHub ; le libellé affiché peut différer. */
const COMPETENCES: { valeur: string; libelle?: string }[] = [
  { valeur: 'Électricité' }, { valeur: 'Plomberie' }, { valeur: 'Climatisation / Froid', libelle: 'Climatisation et froid' },
  { valeur: 'Vidéosurveillance (CCTV)', libelle: 'Vidéosurveillance' }, { valeur: 'Alarme & Sécurité', libelle: 'Alarme et sécurité' },
  { valeur: "Contrôle d'accès" }, { valeur: 'Réseau & Câblage', libelle: 'Réseau et câblage' }, { valeur: 'GPS & Tracking', libelle: 'GPS et tracking' },
  { valeur: 'Maintenance générale' }, { valeur: 'Installation solaire' },
];

const InscriptionTechnicien = () => {
  const [competences, setCompetences] = useState<string[]>([]);
  const basculer = (valeur: string) => setCompetences((liste) => (liste.includes(valeur) ? liste.filter((c) => c !== valeur) : [...liste, valeur]));

  return (
    <Inscription
      titre="Inscription technicien"
      intro="Rejoignez notre réseau de professionnels et trouvez des missions près de chez vous."
      visuel={<Portrait orange />}
      champs={[
        { nom: 'name', libelle: 'Nom complet', indication: 'Votre nom complet', entier: true, autoComplete: 'name' },
        { nom: 'email', libelle: 'Adresse e-mail', type: 'email', indication: 'Votre adresse e-mail', autoComplete: 'email' },
        { nom: 'phone', libelle: 'Téléphone', type: 'tel', indication: '+237 6XX XXX XXX', autoComplete: 'tel' },
        { nom: 'bio', libelle: 'Présentation', indication: 'Décrivez brièvement votre expérience', entier: true, multiligne: true, facultatif: true },
      ]}
      supplement={(
        <fieldset className="vt-competences vt-entier">
          <legend>Compétences<span className="vt-facultatif"> (au moins une)</span></legend>
          <div>
            {COMPETENCES.map(({ valeur, libelle }) => (
              <label key={valeur} className="it-comp-tag"><input type="checkbox" checked={competences.includes(valeur)} onChange={() => basculer(valeur)} />{libelle ?? valeur}</label>
            ))}
          </div>
        </fieldset>
      )}
      controle={() => (competences.length ? undefined : 'Veuillez sélectionner au moins une compétence')}
      donnees={(v) => ({ name: v.name, role: 'technicien', bio: v.bio, competences })}
      bouton="Créer mon compte technicien"
      destination="/technicien/dashboard"
    />
  );
};

export default InscriptionTechnicien;
