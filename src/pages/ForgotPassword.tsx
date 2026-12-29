import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import authService from '../services/authService';
import { Alerte, Champ } from '../components/vitrine/Champs';
import { Bouton } from '../components/vitrine/Elements';
import Icone from '../components/vitrine/Icone';
import PageAcces from '../components/vitrine/PageAcces';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'envoye'>('saisie');
  const [erreur, setErreur] = useState('');

  const envoyer = async (e: FormEvent) => {
    e.preventDefault();
    setErreur('');
    setEtat('envoi');
    try {
      await authService.forgotPassword(email);
      setEtat('envoye');
    } catch (err: any) {
      setErreur(err?.response?.data?.message || "Impossible d'envoyer le lien. Vérifiez l'adresse.");
      setEtat('saisie');
    }
  };

  if (etat === 'envoye') {
    return (
      <PageAcces>
        <Icone nom="enveloppe" taille={64} c1="#2b2a36" c2="#ff6b00" />
        <h1>Vérifiez vos e-mails</h1>
        <p className="vt-texte" role="status">Si un compte existe pour cette adresse, un lien de réinitialisation vient d'être envoyé par e-mail.</p>
        <Bouton vers="/connexion" large>Retour à la connexion</Bouton>
      </PageAcces>
    );
  }

  return (
    <PageAcces>
      <h1>Mot de passe oublié</h1>
      <p className="vt-texte vt-texte--moyen">Saisissez votre adresse e-mail pour recevoir un lien de réinitialisation.</p>
      {erreur && <Alerte>{erreur}</Alerte>}
      <form onSubmit={envoyer}>
        <Champ nom="email" type="email" libelle="E-mail" valeur={email} onChange={(e) => setEmail(e.target.value)} indication="vous@exemple.com" autoComplete="email" />
        <button type="submit" className="vt-bouton vt-bouton--large" disabled={etat === 'envoi'}>{etat === 'envoi' ? 'Envoi…' : 'Envoyer le lien'}</button>
      </form>
      <div><Link to="/connexion" className="vt-lien">Retour à la connexion</Link></div>
    </PageAcces>
  );
};

export default ForgotPassword;
