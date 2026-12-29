import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Footer from '../components/layout/Footer';
import CarteCameroun from '../components/vitrine/CarteCameroun';
import { Alerte, Champ } from '../components/vitrine/Champs';
import { Bouton, Section } from '../components/vitrine/Elements';
import Icone from '../components/vitrine/Icone';
import type { NomIcone } from '../components/vitrine/dessins';
import { VITRINE } from '../config/vitrine';

const VIDE = { prefix: 'M.', firstName: '', lastName: '', phone: '', email: '', message: '' };
const CIVILITES = ['M.', 'Mme', 'Dr'].map((v) => ({ valeur: v, libelle: v }));
const LIENS: [string, string, NomIcone][] = [['Notre mission', 'mission', 'envoi'], ['Notre vision', 'vision', 'oeil'], ['Nos valeurs', 'valeurs', 'coeur']];

const Contact = () => {
  const [saisie, setSaisie] = useState(VIDE);
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'envoye'>('saisie');
  const [erreur, setErreur] = useState('');

  const changer = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setSaisie({ ...saisie, [e.target.name]: e.target.value });

  const envoyer = async (e: FormEvent) => {
    e.preventDefault();
    setErreur('');
    setEtat('envoi');
    try {
      await api.post('/contact', {
        name: `${saisie.prefix} ${saisie.firstName} ${saisie.lastName}`.trim(),
        email: saisie.email, phone: saisie.phone || undefined, message: saisie.message,
      });
      setSaisie(VIDE);
      setEtat('envoye');
    } catch (err: any) {
      setErreur(err?.response?.data?.message || "Échec de l'envoi. Réessayez.");
      setEtat('saisie');
    }
  };

  return (
    <>
      <section className="vt-guichet vt-guichet--contact">
        <div className="vt-guichet-bloc">
          <div className="vt-guichet-grille">
            <div className="vt-guichet-intro">
              <h1 className="vt-titre-page">Contactez-nous</h1>
              <p className="vt-texte">Une question, un problème ou une idée ? Écrivez-nous.</p>
              <ul className="vt-coordonnees">
                <li><Icone nom="epingle" taille={36} /><div><span>Notre adresse</span><strong>{VITRINE.adresse}</strong></div></li>
                {VITRINE.email && <li><Icone nom="enveloppe" taille={36} /><div><span>Écrivez-nous</span><a href={`mailto:${VITRINE.email}`}>{VITRINE.email}</a></div></li>}
                {VITRINE.telephone && <li><Icone nom="telephone" taille={36} /><div><span>Appelez-nous</span><a href={`tel:${VITRINE.telephone.replace(/\s/g, '')}`}>{VITRINE.telephone}</a></div></li>}
              </ul>
            </div>
            {etat === 'envoye' ? (
              <div className="vt-confirmation" role="status">
                <Icone nom="envoi" taille={64} />
                <h2>Votre message a bien été envoyé.</h2>
                <p className="vt-texte">Nous vous répondrons rapidement.</p>
                <Bouton vers="/">Retour à l'accueil</Bouton>
              </div>
            ) : (
              <form className="vt-formulaire" onSubmit={envoyer}>
                {erreur && <Alerte>{erreur}</Alerte>}
                <div className="vt-champs">
                  <Champ entier nom="prefix" libelle="Préfixe" valeur={saisie.prefix} onChange={changer} options={CIVILITES} />
                  <Champ nom="firstName" libelle="Prénom" valeur={saisie.firstName} onChange={changer} indication="Par exemple : Jean" autoComplete="given-name" />
                  <Champ nom="lastName" libelle="Nom de famille" valeur={saisie.lastName} onChange={changer} indication="Par exemple : Dupont" autoComplete="family-name" />
                  <Champ nom="phone" type="tel" facultatif libelle="Numéro de téléphone" valeur={saisie.phone} onChange={changer} indication="+237 6XX XXX XXX" autoComplete="tel" />
                  <Champ nom="email" type="email" libelle="Adresse e-mail" valeur={saisie.email} onChange={changer} indication="jean@exemple.com" autoComplete="email" />
                  <Champ entier multiligne nom="message" libelle="Message" valeur={saisie.message} onChange={changer} indication="Saisissez votre message..." />
                </div>
                <button type="submit" className="vt-bouton vt-bouton--large" disabled={etat === 'envoi'}>{etat === 'envoi' ? 'Envoi…' : 'Envoyer le message'}</button>
              </form>
            )}
          </div>
        </div>
      </section>
      <Section>
        <div className="vt-duo vt-duo--carte">
          <CarteCameroun />
          <div className="vt-pile">
            <h2 className="vt-h2">Où nous trouver</h2>
            <p className="vt-texte">Reliance est basée au Cameroun. Pour mieux nous connaître :</p>
            <div className="vt-lignes">
              {LIENS.map(([libelle, ancre, icone]) => <Link key={ancre} to={`/qui-sommes-nous#${ancre}`}><Icone nom={icone} taille={40} /><span>{libelle}</span><Icone nom="fleche" taille={24} c1="#c2410c" /></Link>)}
            </div>
          </div>
        </div>
      </Section>
      <Footer />
    </>
  );
};

export default Contact;
