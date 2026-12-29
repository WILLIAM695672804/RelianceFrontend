import React from 'react';
import { AgencyGate, MemberAvatar, roleLabel } from './AgencyGate';
import './Agency.css';

const AgencyDashboard: React.FC = () => (
  <AgencyGate>
    {(agency, members) => (
      <div className="agency-page">
        <h1>{agency.name}</h1>
        <p className="subtitle">{agency.description || 'Tableau de bord de votre agence'}</p>
        <div className="agency-stats-row">
          <div className="agency-stat-card"><span className="stat-value">{members.filter((m) => m.role !== 'admin').length}</span><span className="stat-label">Techniciens</span></div>
          <div className="agency-stat-card"><span className="stat-value">—</span><span className="stat-label">Missions actives</span></div>
          <div className="agency-stat-card"><span className="stat-value">—</span><span className="stat-label">Revenus du mois</span></div>
        </div>
        <h2 className="agency-section-title">Équipe</h2>
        {members.map((m) => (
          <div key={m.id} className="agency-member-card">
            <MemberAvatar member={m} />
            <div className="agency-member-info">
              <div className="agency-member-name">{m.user?.name || 'Membre'}</div>
              <div className="agency-member-role">{roleLabel(m.role)}</div>
            </div>
          </div>
        ))}
      </div>
    )}
  </AgencyGate>
);

export default AgencyDashboard;
