import React from 'react';
import './AgencyBadge.css';

/** Signale qu'un technicien est membre d'une agence ; rien pour un indépendant. */
const AgencyBadge: React.FC<{ agency?: { name: string } | null }> = ({ agency }) =>
  agency ? (
    <span className="agency-badge">
      <span className="material-symbols-outlined" aria-hidden="true">groups</span>
      Membre de {agency.name}
    </span>
  ) : null;

export default AgencyBadge;
