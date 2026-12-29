import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { agencyService } from '../../services/agencyService';
import type { Agency, AgencyMember } from '../../services/agencyService';
import './Agency.css';

type Etat = { statut: 'attente' } | { statut: 'erreur' } | { statut: 'pret'; agency: Agency | null; members: AgencyMember[] };

/** Charge l'agence du compte et son équipe, et distingue l'absence d'agence d'un échec de chargement. */
export function AgencyGate({ children }: { children: (agency: Agency, members: AgencyMember[], reload: () => Promise<void>) => React.ReactNode }) {
  const [etat, setEtat] = useState<Etat>({ statut: 'attente' });

  const reload = useCallback(async () => {
    try {
      const agency = await agencyService.getMyAgency();
      const members = agency ? await agencyService.getMembers(agency.id) : [];
      setEtat({ statut: 'pret', agency, members });
    } catch {
      setEtat({ statut: 'erreur' });
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  if (etat.statut === 'attente') return <div className="agency-page"><p>Chargement…</p></div>;
  if (etat.statut === 'erreur') {
    return (
      <div className="agency-page" role="alert">
        <p>Chargement impossible.</p>
        <button className="agency-btn" onClick={reload}>Réessayer</button>
      </div>
    );
  }
  if (!etat.agency) {
    return (
      <div className="agency-page">
        <h1>Votre agence n'est pas encore créée</h1>
        <p className="subtitle">Renseignez sa fiche pour gérer votre équipe.</p>
        <Link className="agency-btn" to="/agence/profil">Créer mon agence</Link>
      </div>
    );
  }
  return <>{children(etat.agency, etat.members, reload)}</>;
}

export const roleLabel = (role: string) => (role === 'admin' ? 'Administrateur' : 'Technicien');

export const MemberAvatar: React.FC<{ member: AgencyMember }> = ({ member }) => (
  <div className="agency-member-avatar">
    {member.user?.avatar_url ? <img src={member.user.avatar_url} alt="" /> : (member.user?.name?.charAt(0) || '?')}
  </div>
);
