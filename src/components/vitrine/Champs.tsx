import { useEffect, useRef } from 'react';
import type { ChangeEvent, InputHTMLAttributes, ReactNode, Ref } from 'react';
import { Link } from 'react-router-dom';
import Icone from './Icone';

type Saisie = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
export interface ChampProps {
  nom: string; libelle: string; valeur: string; onChange: (e: ChangeEvent<Saisie>) => void; type?: string; erreur?: string;
  indication?: string; facultatif?: boolean; entier?: boolean; multiligne?: boolean; options?: { valeur: string; libelle: string }[];
  autoComplete?: InputHTMLAttributes<HTMLInputElement>['autoComplete'];
}

/** Champ libellé, avec message d'erreur relié pour les lecteurs d'écran. */
export const Champ = ({ nom, libelle, valeur, onChange, type = 'text', erreur, indication, facultatif, entier, multiligne, options, autoComplete }: ChampProps) => {
  const id = `champ-${nom}`;
  const commun = {
    id, name: nom, value: valeur, onChange, required: !facultatif, className: 'vt-saisie',
    'aria-invalid': erreur ? true : undefined, 'aria-describedby': erreur ? `${id}-erreur` : undefined,
  };
  return (
    <div className={`vt-champ${entier ? ' vt-entier' : ''}`}>
      <label htmlFor={id}>{libelle}{facultatif && <span className="vt-facultatif"> (facultatif)</span>}</label>
      {options
        ? <select {...commun}>{options.map((o) => <option key={o.valeur} value={o.valeur}>{o.libelle}</option>)}</select>
        : multiligne
          ? <textarea {...commun} rows={3} placeholder={indication} />
          : <input {...commun} type={type} placeholder={indication} autoComplete={autoComplete} />}
      {erreur && <span id={`${id}-erreur`} className="vt-champ-erreur">{erreur}</span>}
    </div>
  );
};

interface CaseProps { nom: string; cochee: boolean; onChange: (e: ChangeEvent<HTMLInputElement>) => void; obligatoire?: boolean; children: ReactNode }
export const Case = ({ nom, cochee, onChange, obligatoire, children }: CaseProps) => (
  <div className="vt-case">
    <input id={`champ-${nom}`} type="checkbox" name={nom} checked={cochee} onChange={onChange} required={obligatoire} />
    <label htmlFor={`champ-${nom}`}>{children}</label>
  </div>
);

export const Conditions = () => (
  <>J'accepte les <Link className="vt-lien-texte" to="/cgu" target="_blank">conditions d'utilisation</Link> et la <Link className="vt-lien-texte" to="/confidentialite" target="_blank">politique de confidentialité</Link></>
);

/** Message d'erreur annoncé, amené à l'écran lorsqu'il apparaît hors du champ de vision. */
export const Alerte = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); }, [children]);
  return <div className="vt-alerte" role="alert" ref={ref as Ref<HTMLDivElement>}><Icone nom="alerte" taille={20} /><div>{children}</div></div>;
};
