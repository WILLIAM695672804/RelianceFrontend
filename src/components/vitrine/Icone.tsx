import { DESSINS } from './dessins';
import type { NomIcone } from './dessins';

interface Props { nom: NomIcone; taille?: number; c1?: string; c2?: string; className?: string }

/** Dessin décoratif de la vitrine ; c1 et c2 remplacent ses deux couleurs. */
const Icone = ({ nom, taille = 24, c1, c2, className }: Props) => {
  const { boite, couleurs, trace } = DESSINS[nom];
  return (
    <svg width={taille} height={taille} viewBox={boite} className={className} aria-hidden="true" focusable="false">
      {trace(c1 ?? couleurs[0], c2 ?? couleurs[1])}
    </svg>
  );
};

export default Icone;
