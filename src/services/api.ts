import axios from 'axios';
import { API_URL } from '../config';

const API_BASE = API_URL;

const api = axios.create({
    baseURL: `${API_BASE}/api/v1`,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
    withCredentials: true, // Send the Sanctum session cookie with every request
    // Sanctum SPA : l'interface et l'API sont d'origines différentes. Depuis axios 1.6,
    // l'en-tête X-XSRF-TOKEN n'est ajouté entre origines que si withXSRFToken est vrai ; sans cela,
    // toute requête POST/PUT/DELETE (connexion comprise) reçoit un 419 « CSRF token mismatch ».
    withXSRFToken: true,
});

// Sanctum SPA : un cookie CSRF doit être posé avant toute requête stateful (POST/PUT/DELETE)
let csrfReady: Promise<void> | null = null;
const ensureCsrfCookie = () => {
    if (!csrfReady) {
        csrfReady = axios.get(`${API_BASE}/sanctum/csrf-cookie`, { withCredentials: true }).then(() => undefined);
        csrfReady.catch(() => { csrfReady = null; });
    }
    return csrfReady;
};

api.interceptors.request.use(async (config) => {
    const method = config.method?.toLowerCase();
    if (method && method !== 'get') {
        await ensureCsrfCookie();
    }
    return config;
});

// Intercepteur: une session expirée/invalide renvoie 401 → déconnexion locale.
// On NE redirige PAS pour le check d'auth au démarrage (getMe), ni si on est déjà sur /connexion.
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // 419 : jeton CSRF périmé (session expirée, ou remplacée par une réponse concurrente au chargement).
        // La requête n'a pas été traitée : on renouvelle le jeton et on la rejoue une seule fois.
        if (error.response?.status === 419 && error.config && !error.config.csrfRejoue) {
            csrfReady = null;
            return api({ ...error.config, csrfRejoue: true } as typeof error.config);
        }
        if (error.response?.status === 401) {
            const url = error.config?.url || '';
            const isAuthCheck = url.includes('/auth/me') || url.includes('/auth/login');
            if (!isAuthCheck && !window.location.pathname.startsWith('/connexion')) {
                window.location.href = '/connexion';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
