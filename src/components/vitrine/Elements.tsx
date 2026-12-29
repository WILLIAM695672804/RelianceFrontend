import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Icone from './Icone';

const IMAGES = '/images/vitrine';
type Fond = 'blanc' | 'gris' | 'sombre' | 'orange';

const cadrage = (ordinateur?: string, telephone?: string) =>
  ({ ...(ordinateur && { '--cadrage': ordinateur }), ...(telephone && { '--cadrage-tel': telephone }) }) as CSSProperties;

interface BoutonProps { vers: string; variante?: 'blanc' | 'blanc-orange' | 'noir' | 'pale' | 'contour'; large?: boolean; children: ReactNode }
export const Bouton = ({ vers, variante, large, children }: BoutonProps) => (
  <Link to={vers} className={`vt-bouton${variante ? ` vt-bouton--${variante}` : ''}${large ? ' vt-bouton--large' : ''}`}>{children}</Link>
);

export const Boutons = ({ children }: { children: ReactNode }) => <div className="vt-boutons vt-boutons--pile">{children}</div>;

interface SectionProps { fond?: Fond; conteneur?: string; children: ReactNode }
export const Section = ({ fond = 'blanc', conteneur = '', children }: SectionProps) => (
  <section className={`vt-section--${fond}${fond === 'sombre' ? ' vt-sur-sombre' : ''}${fond === 'orange' ? ' vt-sur-orange' : ''}`}>
    <div className={`vt-conteneur ${conteneur}`}>{children}</div>
  </section>
);

interface OuvertureProps {
  titre: ReactNode; image: string; alt: string; cadrage?: string; cadrageTel?: string; voile?: boolean; accueil?: boolean;
  hauteur?: number; tailleTitre?: number; tailleTitreTel?: number; complement?: ReactNode; children?: ReactNode;
}
/** Ouverture en pleine largeur : photographie et panneau translucide. */
export const Ouverture = ({ titre, image, alt, cadrage: c, cadrageTel, voile, accueil, hauteur, tailleTitre, tailleTitreTel, complement, children }: OuvertureProps) => (
  <section
    className={`vt-ouverture${voile ? ' vt-ouverture--voile' : ''}${accueil ? ' vt-ouverture--accueil' : ''}`}
    style={{ ...cadrage(c, cadrageTel), ...(tailleTitre && { '--titre': `${tailleTitre}px` }), ...(tailleTitreTel && { '--titre-tel': `${tailleTitreTel}px` }) } as CSSProperties}
  >
    <div className="vt-ouverture-bloc" style={hauteur ? { minHeight: hauteur } : undefined}>
      <div className="vt-ouverture-photo"><img src={`${IMAGES}/${image}.webp`} alt={alt} fetchPriority="high" /></div>
      <div className="vt-ouverture-cadre">
        <div className="vt-panneau"><div className="vt-pile"><h1>{titre}</h1>{children}</div></div>
      </div>
      {complement}
    </div>
  </section>
);

export const Photo = ({ image, alt, cadrage: c }: { image: string; alt: string; cadrage?: string }) => (
  <img src={`${IMAGES}/${image}.webp`} alt={alt} className="vt-photo" style={cadrage(c)} loading="lazy" />
);

interface CarteProps { vers: string; image: string; alt: string; titre: string; texte: string; cadrage?: string; haute?: boolean }
/** Carte cliquable aux deux angles coupés. */
export const Carte = ({ vers, image, alt, titre, texte, cadrage: c, haute }: CarteProps) => (
  <Link to={vers} className={`vt-carte vt-coupe vt-revele${haute ? ' vt-carte--haute' : ''}`}>
    <span className="vt-carte-photo"><Photo image={image} alt={alt} cadrage={c} /></span>
    <span className="vt-carte-bas">
      <span className="vt-carte-textes"><span className="vt-carte-titre">{titre}</span><span className="vt-carte-texte">{texte}</span></span>
      <Icone nom="fleche" taille={28} />
    </span>
  </Link>
);

export const Points = ({ textes, couleur = '#c2410c' }: { textes: string[]; couleur?: string }) => (
  <ul className="vt-points">{textes.map((t) => <li key={t}><Icone nom="coche" taille={20} c1={couleur} /><span>{t}</span></li>)}</ul>
);

/** Technicien détouré dans l'écrou hexagonal. */
export const Portrait = ({ accueil, orange }: { accueil?: boolean; orange?: boolean }) => (
  <div className={`vt-portrait${accueil ? ' vt-portrait--accueil' : ''}`}>
    <Icone nom="ecrouPlein" taille={600} c2={orange ? '#c2410c' : undefined} />
    <div><img src={`${IMAGES}/technicien-detoure.webp`} alt="Un technicien souriant, une clé à la main" /></div>
  </div>
);

export const Ecran = ({ image, alt }: { image: string; alt: string }) => (
  <img src={`${IMAGES}/${image}.webp`} alt={alt} className="vt-ecran" loading="lazy" />
);

/** Écran de l'application enserré dans l'écrou. */
export const EcranEcrou = ({ image, alt }: { image: string; alt: string }) => (
  <div className="vt-mobile"><Icone nom="anneau" taille={520} /><div><Ecran image={image} alt={alt} /></div><Icone nom="anneau" taille={520} /></div>
);

interface BandeauProps { fond: 'gris' | 'sombre' | 'blanc'; titre: ReactNode; texte: string; children: ReactNode }
/** Appel final orange ; « fond » est la couleur de la section précédente, visible derrière l'arrondi. */
export const Bandeau = ({ fond, titre, texte, children }: BandeauProps) => (
  <div className={`vt-fond--${fond}`}>
    <section className="vt-bandeau">
      <Icone nom="logo" taille={620} c1="#a83509" c2="#a83509" />
      <div className="vt-bandeau-cadre">
        <div className="vt-bandeau-textes"><h2 className="vt-h2">{titre}</h2><p>{texte}</p><Boutons>{children}</Boutons></div>
      </div>
    </section>
  </div>
);
