import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getRoleDashboard } from '../../utils/roleDashboard';
import Icone from '../vitrine/Icone';

interface Entree { libelle: string; vers: string; sous?: { libelle: string; vers: string }[] }

const MENU: Entree[] = [
  { libelle: 'Accueil', vers: '/' },
  { libelle: 'À propos', vers: '/qui-sommes-nous', sous: [{ libelle: 'Qui sommes-nous', vers: '/qui-sommes-nous' }, { libelle: 'Équipe', vers: '/equipe' }] },
  { libelle: 'Entreprises', vers: '/entreprises' },
  { libelle: 'Candidats', vers: '/candidats' },
  { libelle: 'Services', vers: '/depannage-maintenance', sous: [{ libelle: 'Dépannage et maintenance', vers: '/depannage-maintenance' }, { libelle: 'Installation et sécurité', vers: '/installation-securite' }] },
  { libelle: 'Contact', vers: '/contact' },
];

const Header = () => {
  const { pathname } = useLocation();
  const { isAuthenticated, role } = useAuth();
  const [ouvert, setOuvert] = useState(false);
  const menu = useRef<HTMLElement>(null);
  const declencheur = useRef<HTMLButtonElement>(null);

  // Menu plein écran : défilement figé, focus retenu à l'intérieur, fermeture par Échap.
  useEffect(() => {
    if (!ouvert) return;
    const bouton = declencheur.current;
    document.body.style.overflow = 'hidden';
    const cibles = () => [...(menu.current?.querySelectorAll<HTMLElement>('a, button') ?? [])];
    cibles()[0]?.focus();
    const touche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOuvert(false);
      if (e.key !== 'Tab') return;
      const liste = cibles();
      const [premier, dernier] = [liste[0], liste[liste.length - 1]];
      if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier.focus(); }
      else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
    };
    document.addEventListener('keydown', touche);
    return () => { document.removeEventListener('keydown', touche); document.body.style.overflow = ''; bouton?.focus(); };
  }, [ouvert]);

  const actif = (e: Entree) => pathname === e.vers || !!e.sous?.some((s) => s.vers === pathname);
  const classe = (oui: boolean) => (oui ? 'vt-actif' : undefined);
  const compte = isAuthenticated ? { libelle: 'Mon espace', vers: getRoleDashboard(role) } : { libelle: 'Connexion', vers: '/connexion' };
  const fermer = () => setOuvert(false);

  return (
    <>
      <header className="vt-entete">
        <div className="vt-barre">
          <Link to="/" className="vt-logo" aria-label="Reliance, accueil"><img src="/images/vitrine/logo-reliance.svg" alt="" /></Link>
          <nav className="vt-nav" aria-label="Navigation principale">
            {MENU.map((e) => e.sous ? (
              <div key={e.libelle} className="vt-deroulant">
                <Link to={e.vers} className={classe(actif(e))}>{e.libelle}<Icone nom="chevron" taille={12} c1="currentColor" /></Link>
                <div className="vt-sousmenu">
                  {e.sous.map((s) => <Link key={s.vers} to={s.vers} className={classe(pathname === s.vers)} aria-current={pathname === s.vers ? 'page' : undefined}>{s.libelle}</Link>)}
                </div>
              </div>
            ) : <Link key={e.libelle} to={e.vers} className={classe(actif(e))} aria-current={actif(e) ? 'page' : undefined}>{e.libelle}</Link>)}
          </nav>
          <div className="vt-barre-actions">
            <Link to={compte.vers} className="vt-bouton">{compte.libelle}</Link>
            <Link to={compte.vers} className="vt-compte-court">{compte.libelle}</Link>
            <button ref={declencheur} type="button" className="vt-rond vt-ouvrir-menu" aria-label="Ouvrir le menu" aria-expanded={ouvert} onClick={() => setOuvert(true)}><Icone nom="menu" taille={22} /></button>
          </div>
        </div>
      </header>
      {ouvert && (
        <nav ref={menu} className="vt-menu" aria-label="Menu">
          <div>
            <div className="vt-menu-haut">
              <Link to="/" className="vt-logo" aria-label="Reliance, accueil" onClick={fermer}><img src="/images/vitrine/logo-reliance.svg" alt="" /></Link>
              <button type="button" className="vt-rond" aria-label="Fermer le menu" onClick={fermer}><Icone nom="croix" taille={20} c1="#ffffff" /></button>
            </div>
            {MENU.map((e) => (
              <div key={e.libelle} className="vt-menu-groupe">
                <Link to={e.vers} className={classe(actif(e))} onClick={fermer}>{e.libelle}</Link>
                {e.sous?.map((s) => <Link key={s.vers} to={s.vers} className={`vt-menu-sous${pathname === s.vers ? ' vt-actif' : ''}`} onClick={fermer}>{s.libelle}</Link>)}
              </div>
            ))}
          </div>
          <div className="vt-menu-bas">
            {!isAuthenticated && <Link to="/devenir-membre" className="vt-bouton vt-bouton--large" onClick={fermer}>Devenir membre</Link>}
            <Link to={compte.vers} className="vt-bouton vt-bouton--large vt-bouton--contour" onClick={fermer}>{compte.libelle}</Link>
          </div>
        </nav>
      )}
    </>
  );
};

export default Header;
