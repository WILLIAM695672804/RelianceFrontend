import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import authService from '../services/authService';
import { Alerte, Champ } from '../components/vitrine/Champs';
import { Bouton } from '../components/vitrine/Elements';
import Icone from '../components/vitrine/Icone';
import PageAcces from '../components/vitrine/PageAcces';

const ResetPassword = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token') || '';
  const email = params.get('email') || '';
  const [motDePasse, setMotDePasse] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'change'>('saisie');
  const [erreur, setErreur] = useState('');
  const [champ, setChamp] = useState<{ password?: string; confirm?: string }>({});

  const envoyer = async (e: FormEvent) => {
    e.preventDefault();
    setErreur('');
    setChamp({});
    if (motDePasse.length < 8) { setChamp({ password: 'Le mot de passe doit faire au moins 8 caractères.' }); return; }
    if (motDePasse !== confirmation) { setChamp({ confirm: 'Les mots de passe ne correspondent pas.' }); return; }
    setEtat('envoi');
    try {
      await authService.resetPassword({ token, email, password: motDePasse, password_confirmation: confirmation });
      setEtat('change');
      setTimeout(() => navigate('/connexion'), 1800);
    } catch (err: any) {
      setErreur(err?.response?.data?.message || 'Ce lien est invalide ou expiré.');
      setEtat('saisie');
    }
  };

  if (!token || !email) {
    return (
      <PageAcces>
        <Icone nom="alerte" taille={64} c1="#2b2a36" c2="#ff6b00" />
        <h1>Lien invalide</h1>
        <p className="vt-texte">Ce lien de réinitialisation est incomplet ou expiré.</p>
        <Bouton vers="/mot-de-passe-oublie" large>Demander un nouveau lien</Bouton>
      </PageAcces>
    );
  }

  if (etat === 'change') {
    return (
      <PageAcces>
        <Icone nom="bouclier" taille={64} />
        <h1>Mot de passe réinitialisé !</h1>
        <p className="vt-texte" role="status">Redirection vers la connexion…</p>
        <Bouton vers="/connexion" large>Aller à la connexion</Bouton>
      </PageAcces>
    );
  }

  return (
    <PageAcces>
      <h1>Nouveau mot de passe</h1>
      <p className="vt-texte vt-texte--moyen">Pour le compte <strong>{email}</strong></p>
      {erreur && <Alerte>{erreur}</Alerte>}
      <form onSubmit={envoyer}>
        <Champ nom="password" type="password" libelle="Nouveau mot de passe" valeur={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} erreur={champ.password} indication="Minimum 8 caractères" autoComplete="new-password" />
        <Champ nom="confirm" type="password" libelle="Confirmer" valeur={confirmation} onChange={(e) => setConfirmation(e.target.value)} erreur={champ.confirm} autoComplete="new-password" />
        <button type="submit" className="vt-bouton vt-bouton--large" disabled={etat === 'envoi'}>{etat === 'envoi' ? 'Réinitialisation…' : 'Réinitialiser'}</button>
      </form>
    </PageAcces>
  );
};

export default ResetPassword;
