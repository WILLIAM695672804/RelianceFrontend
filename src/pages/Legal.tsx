import Footer from '../components/layout/Footer';
import Icone from '../components/vitrine/Icone';

const CONTENUS = {
  cgu: {
    titre: "Conditions générales d'utilisation",
    intro: "Les présentes conditions régissent l'utilisation de la plateforme Reliance, mettant en relation des clients et des techniciens certifiés.",
    articles: [
      ['Objet', "Reliance fournit une plateforme de mise en relation et de gestion d'interventions techniques. L'inscription vaut acceptation des présentes conditions."],
      ['Compte utilisateur', "Chaque utilisateur est responsable de l'exactitude des informations fournies et de la confidentialité de ses identifiants."],
      ['Paiements', "Les paiements et recharges de portefeuille sont opérés via des prestataires sécurisés. Les fonds en escrow sont libérés à la validation de l'intervention."],
      ['Responsabilités', "Reliance agit en qualité d'intermédiaire. La qualité des prestations relève des techniciens, soumis à un processus de vérification (KYC)."],
      ['Résiliation', 'Tout compte peut être suspendu en cas de non-respect des présentes conditions.'],
    ],
  },
  privacy: {
    titre: 'Politique de confidentialité',
    intro: 'Reliance accorde une importance primordiale à la protection de vos données personnelles.',
    articles: [
      ['Données collectées', 'Nous collectons les informations de compte (nom, e-mail, téléphone), de localisation (pour le matching) et de transaction (pour le portefeuille).'],
      ['Utilisation', 'Vos données servent à fournir le service : mise en relation, paiements, notifications et amélioration de la plateforme.'],
      ['Partage', 'Vos données ne sont jamais vendues. Elles peuvent être partagées avec les techniciens concernés par une intervention et nos prestataires de paiement.'],
      ['Sécurité', "Les mots de passe sont chiffrés et l'authentification peut être renforcée par la 2FA."],
      ['Vos droits', 'Vous pouvez accéder, rectifier ou supprimer vos données en nous contactant via la page Contact.'],
    ],
  },
};

const Legal = ({ type }: { type: 'cgu' | 'privacy' }) => {
  const { titre, intro, articles } = CONTENUS[type];
  return (
    <>
      <section className="vt-ouverture">
        <div className="vt-tete-sobre">
          <Icone nom="logo" taille={480} c1="#383744" c2="#383744" />
          <div className="vt-tete-sobre-cadre"><h1 className="vt-titre-page">{titre}</h1><p>{intro}</p></div>
        </div>
      </section>
      <div className="vt-legal">
        <nav aria-label="Sommaire"><ol>{articles.map(([nom], i) => <li key={nom}><a href={`#article-${i + 1}`}>{i + 1}. {nom}</a></li>)}</ol></nav>
        <div className="vt-legal-corps">
          {articles.map(([nom, texte], i) => <section key={nom} id={`article-${i + 1}`}><h2>{i + 1}. {nom}</h2><p className="vt-texte">{texte}</p></section>)}
          <p className="vt-legal-date">Dernière mise à jour : mai 2026.</p>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Legal;
