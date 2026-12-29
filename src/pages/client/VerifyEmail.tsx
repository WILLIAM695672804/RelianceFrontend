import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import authService from '../../services/authService';
import Icone from '../../components/vitrine/Icone';
import PageAcces from '../../components/vitrine/PageAcces';
import { getRoleDashboard } from '../../utils/roleDashboard';

const VerifyEmail = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, refreshUser } = useAuth();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [message, setMessage] = useState('Vérification de votre adresse e-mail en cours...');

    // La vérification ne doit s'exécuter qu'une fois : refreshUser() modifie `user`, ce qui
    // relancerait l'effet en boucle (vérifications et redirections répétées).
    const started = useRef(false);

    useEffect(() => {
        if (started.current) return;
        started.current = true;
        const verify = async () => {
            const queryParams = new URLSearchParams(location.search);
            // Lien direct (id, hash, expires, signature) depuis le 15/11 : l'ancien lien contenait une
            // adresse encodée, motif d'hameçonnage pour les filtres anti-spam. « url » reste accepté
            // pour les courriels envoyés avant, valables jusqu'à leur expiration.
            const [id, hash, expires, signature] = ['id', 'hash', 'expires', 'signature'].map((k) => queryParams.get(k));
            const verificationUrl = id && hash && expires && signature
                ? `/auth/email/verify/${encodeURIComponent(id)}/${encodeURIComponent(hash)}?${new URLSearchParams({ expires, signature })}`
                : queryParams.get('url');

            if (!verificationUrl) {
                setStatus('error');
                setMessage('Lien de vérification invalide ou manquant.');
                return;
            }

            try {
                const response = await authService.verifyEmail(verificationUrl);
                setStatus('success');
                setMessage(response.message || 'Votre e-mail a été vérifié avec succès !');

                // Refresh user data so email_verified_at is updated
                await refreshUser();

                // Redirect to the appropriate dashboard with verified flag
                const dashboardPath = getRoleDashboard(user?.roles?.[0]?.name ?? 'client');

                setTimeout(() => {
                    navigate(`${dashboardPath}?verified=1`, { replace: true });
                }, 1500);
            } catch (error: any) {
                setStatus('error');
                setMessage(error.response?.data?.message || 'Le lien de vérification a expiré ou est invalide.');
            }
        };

        verify();
    }, [location, navigate, refreshUser, user]);

    return (
        <PageAcces>
            {status === 'loading' && <Icone nom="logo" taille={72} className="vt-tourne" />}
            {status === 'success' && <Icone nom="bouclier" taille={64} />}
            {status === 'error' && <Icone nom="alerte" taille={64} c1="#2b2a36" c2="#ff6b00" />}
            <h1>Vérification de l'e-mail</h1>
            <p className="vt-texte" role="status">{message}</p>
            {status === 'success' && <p className="vt-texte vt-texte--moyen">Redirection vers votre tableau de bord...</p>}
            {status === 'error' && (
                <>
                    <p className="vt-texte vt-texte--moyen">Si le problème persiste, demandez un nouveau lien depuis votre profil.</p>
                    <button type="button" className="vt-bouton vt-bouton--large" onClick={() => navigate('/connexion')}>Retour à la connexion</button>
                </>
            )}
        </PageAcces>
    );
};

export default VerifyEmail;
