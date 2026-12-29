import { useEffect, useRef, useState } from 'react';
import type { ClipboardEvent, FormEvent, KeyboardEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getRoleDashboard } from '../../utils/roleDashboard';
import { Alerte } from '../../components/vitrine/Champs';
import Icone from '../../components/vitrine/Icone';
import PageAcces from '../../components/vitrine/PageAcces';

const VIDE = ['', '', '', '', '', ''];

const Auth2FA = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [code, setCode] = useState(VIDE);
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const cases = useRef<(HTMLInputElement | null)[]>([]);
  // Identifiants transmis par la page de connexion.
  const identifiants = useLocation().state as { email?: string; password?: string; remember?: boolean; from?: string } | null;

  useEffect(() => {
    if (!identifiants?.email) { navigate('/connexion'); return; }
    cases.current[0]?.focus();
  }, [identifiants, navigate]);

  const changer = (i: number, valeur: string) => {
    // Un seul chiffre par case : ni espace, ni lettre.
    if (!/^\d?$/.test(valeur)) return;
    setCode(code.map((c, j) => (j === i ? valeur : c)));
    if (valeur && i < 5) cases.current[i + 1]?.focus();
  };

  const coller = (e: ClipboardEvent) => {
    const chiffres = e.clipboardData.getData('text').replace(/\D/g, '');
    if (chiffres.length !== 6) return;
    e.preventDefault();
    setCode(chiffres.split(''));
    cases.current[5]?.focus();
  };

  const touche = (i: number, e: KeyboardEvent) => {
    if (e.key === 'Backspace' && code[i] === '' && i > 0) cases.current[i - 1]?.focus();
  };

  const verifier = async (e: FormEvent) => {
    e.preventDefault();
    setErreur('');
    if (code.join('').length !== 6) { setErreur('Veuillez entrer les 6 chiffres du code OTP.'); return; }
    if (!identifiants?.email || !identifiants.password) { setErreur('Session expirée. Veuillez vous reconnecter.'); return; }
    setEnvoi(true);
    try {
      const { email, password, remember } = identifiants;
      const resultat = await login({ email, password, code: code.join(''), ...(remember && { remember }) });
      navigate(identifiants.from || getRoleDashboard(resultat.user?.roles?.[0]?.name ?? 'client'));
    } catch (err: any) {
      setErreur(err.response?.data?.message || 'Code invalide');
      setCode(VIDE);
      cases.current[0]?.focus();
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <PageAcces>
      <button type="button" className="vt-bouton vt-bouton--gris vt-retour" onClick={() => navigate('/connexion')}><Icone nom="retour" taille={18} />Retour</button>
      <Icone nom="bouclier" taille={60} />
      <h1>Vérification en 2 étapes</h1>
      <p className="vt-texte vt-texte--moyen">Entrez le code à 6 chiffres de votre application d'authentification.</p>
      {erreur && <Alerte>{erreur}</Alerte>}
      <form onSubmit={verifier}>
        <div className="vt-code" role="group" aria-label="Code à 6 chiffres">
          {code.map((chiffre, i) => (
            <input
              key={i} ref={(el) => { cases.current[i] = el; }} className="otp-digit-input" type="text" inputMode="numeric" maxLength={1}
              autoComplete={i === 0 ? 'one-time-code' : 'off'} aria-label={`Chiffre ${i + 1}`} aria-invalid={erreur ? true : undefined}
              value={chiffre} onChange={(e) => changer(i, e.target.value)} onKeyDown={(e) => touche(i, e)} onPaste={coller}
            />
          ))}
        </div>
        <button type="submit" className="vt-bouton vt-bouton--large" disabled={envoi}>{envoi ? 'Vérification…' : 'Vérifier et se connecter'}</button>
      </form>
    </PageAcces>
  );
};

export default Auth2FA;
