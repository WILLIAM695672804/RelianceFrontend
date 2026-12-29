import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { agencyError, agencyService } from '../../services/agencyService';
import type { Agency, AgencyMember } from '../../services/agencyService';
import { AgencyGate, MemberAvatar, roleLabel } from './AgencyGate';
import './Agency.css';

const Equipe: React.FC<{ agency: Agency; members: AgencyMember[]; reload: () => Promise<void> }> = ({ agency, members, reload }) => {
  const { user } = useAuth();
  const [showAdd, setShowAdd] = useState(false);
  const [userId, setUserId] = useState('');
  const [role, setRole] = useState('member');
  const [aRetirer, setARetirer] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');

  const executer = async (action: () => Promise<unknown>, apres: () => void) => {
    setErreur('');
    setEnvoi(true);
    try {
      await action();
      apres();
      await reload();
    } catch (e) {
      setErreur(agencyError(e, 'Opération impossible. Réessayez.'));
    } finally {
      setEnvoi(false);
    }
  };

  const ajouter = (e: React.FormEvent) => {
    e.preventDefault();
    executer(() => agencyService.addMember(agency.id, userId.trim(), role), () => { setShowAdd(false); setUserId(''); });
  };

  return (
    <div className="agency-page">
      <div className="agency-header">
        <h1>Membres de l'agence</h1>
        <button className="agency-btn" onClick={() => setShowAdd(!showAdd)}>{showAdd ? 'Annuler' : 'Ajouter un technicien'}</button>
      </div>

      {showAdd && (
        <form className="agency-info-card agency-add" onSubmit={ajouter}>
          <div className="agency-field">
            <label htmlFor="agency-user">Identifiant du technicien</label>
            <input id="agency-user" value={userId} onChange={(e) => setUserId(e.target.value)} required />
          </div>
          <div className="agency-field">
            <label htmlFor="agency-role">Rôle</label>
            <select id="agency-role" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="member">Technicien</option>
              <option value="admin">Administrateur</option>
            </select>
          </div>
          <button className="agency-btn" disabled={envoi}>{envoi ? 'Ajout…' : 'Ajouter'}</button>
        </form>
      )}
      {erreur && <p className="agency-error" role="alert">{erreur}</p>}

      {members.map((m) => (
        <div key={m.id} className="agency-member-card">
          <MemberAvatar member={m} />
          <div className="agency-member-info">
            <div className="agency-member-name">{m.user?.name || 'Membre'}</div>
            <div className="agency-member-role">{roleLabel(m.role)}, depuis le {new Date(m.joined_at).toLocaleDateString('fr-FR')}</div>
          </div>
          {m.user_id !== user?.id && (
            <div className="agency-member-actions">
              {aRetirer === m.user_id ? (
                <>
                  <button disabled={envoi} onClick={() => executer(() => agencyService.removeMember(agency.id, m.user_id), () => setARetirer(null))}>Confirmer le retrait</button>
                  <button className="neutre" onClick={() => setARetirer(null)}>Annuler</button>
                </>
              ) : (
                <button onClick={() => setARetirer(m.user_id)}>Retirer</button>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

const AgencyMembers: React.FC = () => (
  <AgencyGate>{(agency, members, reload) => <Equipe agency={agency} members={members} reload={reload} />}</AgencyGate>
);

export default AgencyMembers;
