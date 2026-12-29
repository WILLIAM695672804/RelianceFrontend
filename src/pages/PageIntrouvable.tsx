import Footer from '../components/layout/Footer';
import { Bouton, Boutons, Ouverture } from '../components/vitrine/Elements';

const PageIntrouvable = () => (
  <>
    <Ouverture hauteur={760} tailleTitre={64} image="carte-electronique-large" alt="Une main répare une carte électronique" cadrage="60% 50%" cadrageTel="78% 50%" titre="Page introuvable">
      <p>Cette page n'existe pas ou a été déplacée. Revenez à l'accueil ou écrivez-nous.</p>
      <Boutons>
        <Bouton vers="/">Retour à l'accueil</Bouton>
        <Bouton vers="/contact" variante="blanc">Nous contacter</Bouton>
      </Boutons>
    </Ouverture>
    <div className="vt-respiration" />
    <Footer />
  </>
);

export default PageIntrouvable;
