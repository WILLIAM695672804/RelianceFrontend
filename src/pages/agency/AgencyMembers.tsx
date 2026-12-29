import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { agencyError, agencyService } from '../../services/agencyService';
import type { Agency, AgencyMember, SentInvitation, TechnicianMatch } from '../../services/agencyService';
import { AgencyGate, MemberAvatar, roleLabel } from './AgencyGate';
import './Agency.css';

const jour = (date: string) => new Date(date).toLocaleDateString('fr-FR');

const etatInvitation = (i: SentInvitation) =>
  i.status === 'pending' ? `En attente de confirmation, jusqu'au ${jour(i.expires_at)}`
    : i.status === 'declined' ? 'Invitation refusée' : 'Invitation expirée';

const Equipe: React.FC<{ agency: Agency; members: AgencyMember[]; reload: () => Promise<void> }> = ({ agency, members, reload }) => {
  const { user } = useAuth();
  const [showAdd, setShowAdd] = useState(false);
  const [contact, setContact] = useState('');
  const [nom, setNom] = useState('');
  const [resultats, setResultats] = useState<TechnicianMatch[] | null>(null);
  const [invitations, setInvitations] = useState<SentInvitation[]>([]);
  const [aRetirer, setARetirer] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  const [succes, setSucces] = useState('');

  const chargerInvitations = useCallback(async () => {
    try {
      setInvitations(await agencyService.getInvitations(agency.id));
    } catch (e) {
      setErreur(agencyError(e, 'Les invitations n\'ont pas pu être chargées.'));
    }
  }, [agency.id]);

  useEffect(() => { chargerInvitations(); }, [chargerInvitations]);

  const executer = async (action: () => Promise<unknown>) => {
    setErreur('');
    setSucces('');
    setEnvoi(true);
    try {
      await action();
    } catch (e) {
      setErreur(agencyError(e, 'Opération impossible. Réessayez.'));
    } finally {
      setEnvoi(false);
    }
  };

  const inviter = (cible: { user_id: string } | { contact: string }) => executer(async () => {
    setSucces(await agencyService.invite(agency.id, cible));
    setShowAdd(false);
    setContact('');
    setNom('');
    setResultats(null);
    await chargerInvitations();
  });

  return (
    <div className="agency-page">
      <div className="agency-header">
        <h1>Membres de l'agence</h1>
        <button className="agency-btn" onClick={() => setShowAdd(!showAdd)}>{showAdd ? 'Fermer' : 'Inviter un technicien'}</button>
      </div>

      {showAdd && (
        <div className="agency-info-card agency-add">
          <p className="subtitle">Le technicien reçoit une invitation et ne rejoint votre équipe qu'après l'avoir acceptée.</p>
          <form onSubmit={(e) => { e.preventDefault(); executer(async () => setResultats(await agencyService.searchTechnicians(nom.trim()))); }}>
            <div className="agency-field">
              <label htmlFor="agency-search">Chercher par nom</label>
              <div className="agency-inline">
                <input id="agency-search" value={nom} onChange={(e) => setNom(e.target.value)} required />
                <button className="agency-btn" disabled={envoi}>Rechercher</button>
              </div>
            </div>
          </form>
          {resultats?.length === 0 && <p className="subtitle">Aucun technicien trouvé. Invitez-le par e-mail ou par téléphone.</p>}
          {resultats?.map((t) => (
            <div key={t.id} className="agency-member-card">
              <div className="agency-member-info">
                <div className="agency-member-name">{t.name}</div>
                <div className="agency-member-role">{[t.skills[0]?.name, t.location?.city].filter(Boolean).join(', ')}</div>
              </div>
              <button className="agency-btn" disabled={envoi} aria-label={`Inviter ${t.name}`} onClick={() => inviter({ user_id: t.id })}>Inviter</button>
            </div>
          ))}
          <form onSubmit={(e) => { e.preventDefault(); inviter({ contact: contact.trim() }); }}>
            <div className="agency-field">
              <label htmlFor="agency-contact">Ou inviter par e-mail ou téléphone</label>
              <div className="agency-inline">
                <input id="agency-contact" value={contact} onChange={(e) => setContact(e.target.value)} required />
                <button className="agency-btn" disabled={envoi}>Envoyer l'invitation</button>
              </div>
            </div>
          </form>
        </div>
      )}
      {erreur && <p className="agency-error" role="alert">{erreur}</p>}
      {succes && <p className="agency-success" role="status">{succes}</p>}

      {members.map((m) => (
        <div key={m.id} className="agency-member-card">
          <MemberAvatar member={m} />
          <div className="agency-member-info">
            <div className="agency-member-name">{m.user?.name || 'Membre'}</div>
            <div className="agency-member-role">{roleLabel(m.role)}, depuis le {jour(m.joined_at)}</div>
          </div>
          {m.user_id !== user?.id && (
            <div className="agency-member-actions">
              {aRetirer === m.user_id ? (
                <>
                  <button disabled={envoi} onClick={() => executer(async () => { await agencyService.removeMember(agency.id, m.user_id); setARetirer(null); await reload(); })}>Confirmer le retrait</button>
                  <button className="neutre" onClick={() => setARetirer(null)}>Annuler</button>
                </>
              ) : (
                <button onClick={() => setARetirer(m.user_id)}>Retirer</button>
              )}
            </div>
          )}
        </div>
      ))}

      {invitations.length > 0 && <h2 className="agency-section-title agency-invitations">Invitations</h2>}
      {invitations.map((i) => (
        <div key={i.id} className="agency-member-card">
          <div className="agency-member-info">
            <div className="agency-member-name">{i.technician?.name ?? i.contact}</div>
            <div className="agency-member-role">{etatInvitation(i)}</div>
          </div>
          {i.status === 'pending' && (
            <div className="agency-member-actions">
              <button className="neutre" disabled={envoi} onClick={() => executer(async () => { await agencyService.cancelInvitation(agency.id, i.id); await chargerInvitations(); })}>Annuler l'invitation</button>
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
