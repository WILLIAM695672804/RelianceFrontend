import { useState } from 'react';
import type { ChangeEvent, FormEvent, ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { RegisterData } from '../../services/authService';
import Footer from '../layout/Footer';
import { Alerte, Case, Champ, Conditions } from './Champs';
import type { ChampProps } from './Champs';

/** Le serveur répond en anglais aux règles de validation standard ; seules celles que ce formulaire peut provoquer sont traduites. */
const traduire = (cle: string, message: string) => {
  if (/already been taken/.test(message)) return cle === 'phone' ? 'Ce numéro de téléphone est déjà utilisé.' : 'Cette adresse e-mail est déjà utilisée.';
  if (/valid email/.test(message)) return 'Cette adresse e-mail est invalide.';
  if (/is required/.test(message)) return 'Ce champ est obligatoire.';
  const longueur = /must be at least (\d+) characters/.exec(message);
  if (longueur) return `Saisissez au moins ${longueur[1]} caractères.`;
  const maximum = /must not be greater than (\d+) characters/.exec(message);
  if (maximum) return `Saisissez au plus ${maximum[1]} caractères.`;
  return message;
};

type Valeurs = Record<string, string>;
export interface ChampInscription extends Pick<ChampProps, 'nom' | 'libelle' | 'type' | 'indication' | 'facultatif' | 'entier' | 'multiligne' | 'options' | 'autoComplete'> {
  /** Nom du champ côté API lorsqu'il diffère, pour placer ses erreurs. */
  api?: string;
}

interface Props {
  titre: string; intro: string; visuel: ReactNode; champs: ChampInscription[]; bouton: string; destination: string;
  /** Données propres au profil, ajoutées aux coordonnées communes. */
  donnees: (v: Valeurs) => Pick<RegisterData, 'name' | 'role'> & Partial<RegisterData>;
  supplement?: ReactNode;
  /** Contrôle propre au profil : message d'erreur, ou rien. */
  controle?: () => string | undefined;
}

const COMMUNS: ChampInscription[] = [
  { nom: 'password', libelle: 'Mot de passe', type: 'password', indication: 'Minimum 8 caractères', autoComplete: 'new-password' },
  { nom: 'passwordConfirmation', libelle: 'Confirmer le mot de passe', type: 'password', indication: 'Confirmez votre mot de passe', autoComplete: 'new-password' },
];
const A_CORRIGER = 'Une erreur est survenue. Vérifiez les champs signalés.';

/** Formulaire d'inscription commun aux quatre profils. */
const Inscription = ({ titre, intro, visuel, champs, bouton, destination, donnees, supplement, controle }: Props) => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const tous = [...champs, ...COMMUNS];
  const [valeurs, setValeurs] = useState<Valeurs>(() => Object.fromEntries(tous.map((c) => [c.nom, c.options?.[0].valeur ?? ''])));
  const [accepte, setAccepte] = useState(false);
  const [erreur, setErreur] = useState('');
  const [erreurs, setErreurs] = useState<Valeurs>({});
  const [envoi, setEnvoi] = useState(false);

  const changer = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setValeurs((v) => ({ ...v, [name]: value }));
  };

  const refus = (reponse?: { message?: string; errors?: Record<string, string[]> }) => {
    const parChamp: Valeurs = {};
    let autre = '';
    for (const [cle, messages] of Object.entries(reponse?.errors ?? {})) {
      const champ = tous.find((c) => (c.api ?? c.nom) === cle);
      const message = traduire(cle, [messages].flat()[0]);
      if (champ) parChamp[champ.nom] = message; else autre ||= message;
    }
    setErreurs(parChamp);
    setErreur(autre || (Object.keys(parChamp).length ? A_CORRIGER : reponse?.message || 'Une erreur est survenue. Réessayez dans un instant.'));
  };

  const envoyer = async (e: FormEvent) => {
    e.preventDefault();
    setErreur('');
    setErreurs({});
    if (valeurs.password !== valeurs.passwordConfirmation) {
      setErreurs({ passwordConfirmation: 'Les mots de passe ne correspondent pas' });
      setErreur(A_CORRIGER);
      return;
    }
    const refusProfil = controle?.();
    if (refusProfil) { setErreur(refusProfil); return; }
    if (!accepte) { setErreur("Veuillez accepter les conditions d'utilisation"); return; }
    setEnvoi(true);
    try {
      await register({ email: valeurs.email, phone: valeurs.phone, password: valeurs.password, password_confirmation: valeurs.passwordConfirmation, ...donnees(valeurs) });
      navigate(destination);
    } catch (err: any) {
      refus(err?.response?.data);
    } finally {
      setEnvoi(false);
    }
  };

  const rendre = (c: ChampInscription) => <Champ key={c.nom} {...c} valeur={valeurs[c.nom]} onChange={changer} erreur={erreurs[c.nom]} />;

  return (
    <>
      <section className="vt-guichet">
        <div className="vt-guichet-bloc">
          <div className="vt-guichet-grille">
            <div className="vt-guichet-intro">
              <h1 className="vt-titre-page">{titre}</h1>
              <p className="vt-texte">{intro}</p>
              <div className="vt-guichet-visuel">{visuel}</div>
            </div>
            <form className="vt-formulaire" onSubmit={envoyer}>
              {erreur && <Alerte>{erreur}</Alerte>}
              <div className="vt-champs">
                {champs.map(rendre)}
                {supplement}
                {COMMUNS.map(rendre)}
              </div>
              <Case nom="acceptTerms" cochee={accepte} onChange={(e) => setAccepte(e.target.checked)} obligatoire><Conditions /></Case>
              <button type="submit" className="vt-bouton vt-bouton--large" disabled={envoi}>{envoi ? 'Création du compte…' : bouton}</button>
              <p className="vt-texte vt-texte--moyen">Vous avez déjà un compte ? <Link to="/connexion" className="vt-lien-texte">Connectez-vous</Link></p>
            </form>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
};

export default Inscription;
