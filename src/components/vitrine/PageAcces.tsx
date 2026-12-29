import type { CSSProperties, ReactNode } from 'react';

interface Props { photo?: 'technicien' | 'technicienne'; pied?: ReactNode; children: ReactNode }

const PHOTOS = {
  technicien: { fichier: 'technicien-cle-large', alt: 'Un technicien souriant, une clé à la main', tel: '82% 20%' },
  technicienne: { fichier: 'technicienne-tableau-large', alt: 'Une technicienne travaille sur un tableau électrique', tel: '86% 40%' },
};

/** Écrans d'accès au compte : photographie et carte blanche. */
const PageAcces = ({ photo = 'technicienne', pied, children }: Props) => {
  const p = PHOTOS[photo];
  return (
    <>
      <section className={`vt-acces${pied ? ' vt-acces--pied' : ''}`} style={{ '--cadrage': '100% 50%', '--cadrage-tel': p.tel } as CSSProperties}>
        <div className="vt-acces-bloc">
          <div className="vt-ouverture-photo"><img src={`/images/vitrine/${p.fichier}.webp`} alt={p.alt} /></div>
          <div className="vt-acces-cadre"><div className="vt-acces-carte">{children}</div></div>
        </div>
      </section>
      {pied}
    </>
  );
};

export default PageAcces;
