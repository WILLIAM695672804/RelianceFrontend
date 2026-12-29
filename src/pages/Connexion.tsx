import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../context/AuthContext';
import { getRoleDashboard } from '../utils/roleDashboard';
import Footer from '../components/layout/Footer';
import { Alerte, Case, Champ } from '../components/vitrine/Champs';
import PageAcces from '../components/vitrine/PageAcces';

const Connexion = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, role } = useAuth();
  const from = (location.state as { from?: string } | null)?.from;
  const [saisie, setSaisie] = useState({ email: '', password: '', remember: false });
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [aVerifier, setAVerifier] = useState(false);
  const [renvoi, setRenvoi] = useState('');

  // Déjà connecté : tableau de bord du rôle.
  useEffect(() => {
    if (isAuthenticated && role !== 'guest') navigate(from || getRoleDashboard(role), { replace: true });
  }, [isAuthenticated, role, navigate, from]);

  const changer = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setSaisie({ ...saisie, [e.target.name]: e.target.value });

  const envoyer = async (e: FormEvent) => {
    e.preventDefault();
    setErreur('');
    setAVerifier(false);
    setRenvoi('');
    setEnvoi(true);
    try {
      const resultat = await login(saisie);
      if (resultat.requires_2fa) {
        navigate('/auth/2fa', { state: { ...saisie, from } });
        return;
      }
      navigate(from || getRoleDashboard((resultat.user?.roles?.[0]?.name || 'client') as UserRole), { replace: true });
    } catch (err: any) {
      setErreur(err.response?.data?.message || 'Une erreur est survenue');
      setAVerifier(!!err.response?.data?.requires_email_verification);
    } finally {
      setEnvoi(false);
    }
  };

  const renvoyer = async () => {
    try {
      setRenvoi((await authService.resendVerificationEmailFor(saisie.email)).message);
    } catch {
      setRenvoi('Envoi impossible pour le moment, réessayez dans un instant.');
    }
  };

  return (
    <PageAcces photo="technicien" pied={<Footer />}>
      <h1>Connectez-vous</h1>
      {erreur && (
        <Alerte>
          <span>{erreur}</span>
          {aVerifier && <button type="button" className="vt-lien-texte" onClick={renvoyer}>Renvoyer le lien de vérification</button>}
          {renvoi && <span>{renvoi}</span>}
        </Alerte>
      )}
      <form onSubmit={envoyer}>
        <Champ nom="email" type="email" libelle="Adresse e-mail" valeur={saisie.email} onChange={changer} autoComplete="username" />
        <Champ nom="password" type="password" libelle="Mot de passe" valeur={saisie.password} onChange={changer} autoComplete="current-password" />
        <div className="vt-rang">
          <Case nom="remember" cochee={saisie.remember} onChange={(e) => setSaisie({ ...saisie, remember: e.target.checked })}>Se souvenir de moi</Case>
          <Link to="/mot-de-passe-oublie" className="vt-lien">Mot de passe oublié ?</Link>
        </div>
        <button type="submit" className="vt-bouton vt-bouton--large" disabled={envoi}>{envoi ? 'Connexion…' : 'Connexion'}</button>
      </form>
      <p className="vt-texte vt-texte--moyen">Vous n'avez pas encore de compte ? <Link to="/devenir-membre" className="vt-lien-texte">Inscrivez-vous</Link></p>
    </PageAcces>
  );
};

export default Connexion;
