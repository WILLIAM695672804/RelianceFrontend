import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Icone from '../vitrine/Icone';
import '../vitrine/vitrine.css';

/** Invite le visiteur à se connecter avant de contacter un technicien. */
const AuthModal = () => {
  const { isAuthModalOpen, closeAuthModal } = useAuth();
  const navigate = useNavigate();
  const fenetre = useRef<HTMLDialogElement>(null);

  // <dialog> modal : le navigateur retient le focus, gère Échap et rend le focus à la fermeture.
  useEffect(() => { if (isAuthModalOpen) fenetre.current?.showModal?.(); }, [isAuthModalOpen]);

  if (!isAuthModalOpen) return null;
  const aller = (vers: string) => { closeAuthModal(); navigate(vers); };

  return (
    <dialog ref={fenetre} className="vt vt-dialogue" aria-labelledby="titre-rejoindre" onClose={closeAuthModal} onClick={(e) => { if (e.target === e.currentTarget) closeAuthModal(); }}>
      <div className="vt-fenetre">
        <button type="button" className="vt-rond vt-fenetre-fermer" aria-label="Fermer" onClick={closeAuthModal}><Icone nom="croix" taille={20} /></button>
        <Icone nom="logo" taille={72} />
        <h2 id="titre-rejoindre">Rejoignez la communauté</h2>
        <p className="vt-texte vt-texte--moyen">Connectez-vous pour interagir avec les techniciens, aimer leurs réalisations et demander des interventions.</p>
        <button type="button" className="vt-bouton vt-bouton--large" onClick={() => aller('/connexion')}>Se connecter ou s'inscrire</button>
        <div className="vt-ou">ou</div>
        <button type="button" className="vt-bouton vt-bouton--large vt-bouton--bordure" onClick={() => aller('/connexion')}>Je suis un professionnel</button>
        <p className="vt-texte vt-texte--petit">
          En continuant, vous acceptez nos <Link className="vt-lien-texte" to="/cgu" onClick={closeAuthModal}>conditions d'utilisation</Link> et notre <Link className="vt-lien-texte" to="/confidentialite" onClick={closeAuthModal}>politique de confidentialité</Link>.
        </p>
      </div>
    </dialog>
  );
};

export default AuthModal;
