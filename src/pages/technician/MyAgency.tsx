import React, { useCallback, useEffect, useState } from 'react';
import { agencyError, agencyService } from '../../services/agencyService';
import type { Agency, ReceivedInvitation } from '../../services/agencyService';
import '../agency/Agency.css';

type Etat = { agency: Agency | null; invitations: ReceivedInvitation[] };

/** Agence du technicien : invitations à confirmer, fiche de l'agence rejointe et départ. */
const MyAgency: React.FC = () => {
  const [etat, setEtat] = useState<Etat | null>(null);
  const [echec, setEchec] = useState(false);
  const [depart, setDepart] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  const [succes, setSucces] = useState('');

  const charger = useCallback(async () => {
    try {
      const [agency, invitations] = await Promise.all([agencyService.getMyAgency(), agencyService.getMyInvitations()]);
      setEtat({ agency, invitations });
      setEchec(false);
    } catch {
      setEchec(true);
    }
  }, []);

  useEffect(() => { charger(); }, [charger]);

  const executer = async (action: () => Promise<string>) => {
    setErreur('');
    setSucces('');
    setEnvoi(true);
    try {
      setSucces(await action());
      setDepart(false);
    } catch (e) {
      setErreur(agencyError(e, 'Opération impossible. Réessayez.'));
    } finally {
      // Un refus du serveur signale souvent une invitation déjà annulée : la liste est relue.
      await charger();
      setEnvoi(false);
    }
  };

  if (echec) {
    return (
      <div className="agency-page" role="alert">
        <p>Chargement impossible.</p>
        <button className="agency-btn" onClick={charger}>Réessayer</button>
      </div>
    );
  }
  if (!etat) return <div className="agency-page"><p>Chargement…</p></div>;

  const { agency, invitations } = etat;
  return (
    <div className="agency-page">
      <h1>Mon agence</h1>
      {erreur && <p className="agency-error" role="alert">{erreur}</p>}
      {succes && <p className="agency-success" role="status">{succes}</p>}

      {agency ? (
        <div className="agency-info-card">
          <h2 className="agency-section-title">{agency.name}</h2>
          {agency.description && <p>{agency.description}</p>}
          <p className="subtitle">{[agency.address, agency.contact_phone, agency.contact_email].filter(Boolean).join(', ')}</p>
          {depart ? (
            <>
              <p>Vous exercerez de nouveau en indépendant. Une nouvelle invitation sera nécessaire pour revenir.</p>
              <div className="agency-reponse">
                <button className="agency-btn" disabled={envoi} onClick={() => executer(agencyService.leave)}>Confirmer mon départ</button>
                <button className="agency-btn secondaire" onClick={() => setDepart(false)}>Rester</button>
              </div>
            </>
          ) : (
            <button className="agency-btn secondaire" onClick={() => setDepart(true)}>Quitter l'agence</button>
          )}
        </div>
      ) : (
        <p className="subtitle">Vous exercez en indépendant. Les agences peuvent vous inviter à rejoindre leur équipe ; la décision vous appartient.</p>
      )}

      {invitations.length > 0 && <h2 className="agency-section-title agency-invitations">Invitations reçues</h2>}
      {invitations.map((i) => (
        <div key={i.id} className="agency-info-card">
          <h3 className="agency-member-name">{i.agency.name}</h3>
          {i.agency.description && <p>{i.agency.description}</p>}
          <p className="subtitle">{i.agency.address ? `${i.agency.address}. ` : ''}Répondez avant le {new Date(i.expires_at).toLocaleDateString('fr-FR')}.</p>
          {i.role === 'admin' && <p>Vous pourriez aussi gérer l'équipe de cette agence.</p>}
          {agency && <p>Vous devez quitter {agency.name} avant de rejoindre cette agence.</p>}
          <div className="agency-reponse">
            <button className="agency-btn" disabled={envoi || !!agency} onClick={() => executer(() => agencyService.respond(i.id, 'accept'))}>Accepter</button>
            <button className="agency-btn secondaire" disabled={envoi} onClick={() => executer(() => agencyService.respond(i.id, 'decline'))}>Refuser</button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MyAgency;
