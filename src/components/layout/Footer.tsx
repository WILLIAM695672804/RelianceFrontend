import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { VITRINE } from '../../config/vitrine';
import Icone from '../vitrine/Icone';

const LIENS = [
  ['Accueil', '/'], ['À propos', '/qui-sommes-nous'], ['Services', '/depannage-maintenance'],
  ['Contact', '/contact'], ['CGU', '/cgu'], ['Confidentialité', '/confidentialite'],
];
const RESEAUX = [['facebook', 'Facebook'], ['x', 'X'], ['linkedin', 'LinkedIn']] as const;

const Newsletter = () => {
  const [email, setEmail] = useState('');
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'recu' | 'echec'>('saisie');

  // Aucune route dédiée côté serveur : la demande est déposée parmi les messages de contact.
  const envoyer = async (e: FormEvent) => {
    e.preventDefault();
    setEtat('envoi');
    try {
      await api.post('/contact', { name: email, email, subject: 'Newsletter', message: "Demande d'abonnement à la newsletter." });
      setEmail('');
      setEtat('recu');
    } catch {
      setEtat('echec');
    }
  };

  return (
    <form className="vt-newsletter" onSubmit={envoyer}>
      <h2>Newsletter</h2>
      <label htmlFor="newsletter-email">Restez informé des nouvelles fonctionnalités et actualités.</label>
      <input id="newsletter-email" type="email" className="vt-saisie" placeholder="Votre e-mail" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <button type="submit" className="vt-bouton vt-bouton--large" disabled={etat === 'envoi'}>S'abonner</button>
      <div role="status">
        {etat === 'recu' && <p>Votre demande d'abonnement est enregistrée.</p>}
        {etat === 'echec' && <p>L'envoi a échoué. Réessayez dans un instant.</p>}
      </div>
    </form>
  );
};

/** « fond » est la couleur de la section précédente, visible derrière l'arrondi. */
const Footer = ({ fond = 'blanc' }: { fond?: 'blanc' | 'gris' | 'orange' }) => {
  const reseaux = RESEAUX.filter(([cle]) => VITRINE.reseaux[cle]);
  return (
    <div className={`vt-fond--${fond}`}>
      <footer className="vt-pied">
        <div className="vt-pied-cadre">
          <div className="vt-pied-grille">
            <div className="vt-pied-marque">
              <div className="vt-pied-nom"><Icone nom="logo" taille={56} c1="#ffffff" c2="#ff6b00" />Reliance</div>
              <p>Venir en aide aux clients en les connectant avec des techniciens qualifiés pour répondre à leurs besoins de dépannage et maintenance.</p>
              {reseaux.length > 0 && (
                <div className="vt-reseaux">
                  {reseaux.map(([cle, nom]) => <a key={cle} className="vt-rond" href={VITRINE.reseaux[cle]} aria-label={nom} target="_blank" rel="noreferrer"><Icone nom={cle} taille={20} /></a>)}
                </div>
              )}
            </div>
            <nav className="vt-pied-colonne" aria-label="Pied de page">
              <h2>Navigation</h2>
              {LIENS.map(([libelle, vers]) => <Link key={vers} to={vers}>{libelle}</Link>)}
            </nav>
            <div className="vt-pied-colonne">
              <h2>Contact</h2>
              <span>{VITRINE.adresse}</span>
              {VITRINE.email && <a href={`mailto:${VITRINE.email}`}>{VITRINE.email}</a>}
              {VITRINE.telephone && <a href={`tel:${VITRINE.telephone.replace(/\s/g, '')}`}>{VITRINE.telephone}</a>}
            </div>
            <Newsletter />
          </div>
          <p className="vt-mentions">© {new Date().getFullYear()} Reliance Platform. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
};

export default Footer;
