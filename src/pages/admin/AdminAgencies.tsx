import React, { useCallback, useEffect, useState } from 'react';
import { adminAgencyService, agencyError } from '../../services/agencyService';
import type { AdminAgency } from '../../services/agencyService';
import '../agency/Agency.css';
import './Admin.css';

/** Validation des agences : seules les agences validées sont présentées aux clients. */
const AdminAgencies: React.FC = () => {
  const [agences, setAgences] = useState<AdminAgency[] | null>(null);
  const [page, setPage] = useState(1);
  const [derniere, setDerniere] = useState(1);
  const [total, setTotal] = useState(0);
  const [envoi, setEnvoi] = useState<string | null>(null);
  const [erreur, setErreur] = useState('');

  const charger = useCallback(async () => {
    try {
      const r = await adminAgencyService.list(page);
      setAgences(r.data);
      setDerniere(r.last_page);
      setTotal(r.total);
      setErreur('');
    } catch (e) {
      setErreur(agencyError(e, 'Les agences n\'ont pas pu être chargées.'));
    }
  }, [page]);

  useEffect(() => { charger(); }, [charger]);

  const basculer = async (agence: AdminAgency) => {
    setEnvoi(agence.id);
    try {
      await adminAgencyService.setValidated(agence.id, !agence.validated_at);
      await charger();
    } catch (e) {
      setErreur(agencyError(e, 'Opération impossible. Réessayez.'));
    } finally {
      setEnvoi(null);
    }
  };

  return (
    <div className="adm-dashboard">
      <div className="adm-page-header"><h2>Agences ({total})</h2></div>
      <p>Le nom d'une agence n'est affiché aux clients qu'après votre validation. S'il change, une nouvelle validation est nécessaire.</p>
      {erreur && <p className="agency-error" role="alert">{erreur} <button className="agency-btn" onClick={charger}>Réessayer</button></p>}
      {!agences && !erreur && <p>Chargement…</p>}
      {agences?.length === 0 && <p>Aucune agence inscrite.</p>}
      {agences?.map((a) => (
        <div key={a.id} className="agency-member-card">
          <div className="agency-member-info">
            <div className="agency-member-name">{a.name}</div>
            <div className="agency-member-role">{[a.address, a.contact_phone, a.contact_email].filter(Boolean).join(', ')}</div>
            <div className="agency-member-role">
              {a.members_count} membre(s). {a.validated_at ? `Validée le ${new Date(a.validated_at).toLocaleDateString('fr-FR')}` : 'En attente de validation'}
            </div>
          </div>
          <button className={`agency-btn ${a.validated_at ? 'secondaire' : ''}`} disabled={envoi === a.id} onClick={() => basculer(a)}
            aria-label={`${a.validated_at ? 'Retirer la validation de' : 'Valider'} ${a.name}`}>
            {a.validated_at ? 'Retirer la validation' : 'Valider'}
          </button>
        </div>
      ))}
      {derniere > 1 && (
        <div className="agency-reponse">
          <button className="agency-btn secondaire" disabled={page <= 1} onClick={() => setPage(page - 1)}>Précédent</button>
          <span>Page {page} sur {derniere}</span>
          <button className="agency-btn secondaire" disabled={page >= derniere} onClick={() => setPage(page + 1)}>Suivant</button>
        </div>
      )}
    </div>
  );
};

export default AdminAgencies;
