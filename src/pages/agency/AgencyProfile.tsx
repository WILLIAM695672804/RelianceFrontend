import React, { useCallback, useEffect, useState } from 'react';
import { agencyError, agencyService } from '../../services/agencyService';
import type { Agency, AgencyForm } from '../../services/agencyService';
import './Agency.css';

const formOf = (a: Agency | null): AgencyForm => ({
  name: a?.name ?? '',
  description: a?.description ?? '',
  address: a?.address ?? '',
  phone: a?.contact_phone ?? '',
  email: a?.contact_email ?? '',
});

/** Fiche de l'agence ; la crée lorsque le compte n'en a pas encore. */
const AgencyProfile: React.FC = () => {
  const [agency, setAgency] = useState<Agency | null>(null);
  const [form, setForm] = useState<AgencyForm>(formOf(null));
  const [statut, setStatut] = useState<'attente' | 'pret' | 'erreur'>('attente');
  const [saving, setSaving] = useState(false);
  const [avis, setAvis] = useState<{ ok: boolean; texte: string } | null>(null);

  const load = useCallback(async () => {
    try {
      const a = await agencyService.getMyAgency();
      setAgency(a);
      setForm(formOf(a));
      setStatut('pret');
    } catch {
      setStatut('erreur');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const champ = (name: keyof AgencyForm) => ({
    id: `agency-${name}`,
    value: form[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [name]: e.target.value }),
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setAvis(null);
    setSaving(true);
    try {
      const a = agency ? await agencyService.updateAgency(agency.id, form) : await agencyService.createAgency(form);
      setAgency(a);
      setForm(formOf(a));
      setAvis({ ok: true, texte: agency ? 'Profil mis à jour' : 'Agence créée' });
    } catch (err) {
      setAvis({ ok: false, texte: agencyError(err, 'Enregistrement impossible. Réessayez.') });
    } finally {
      setSaving(false);
    }
  };

  if (statut === 'attente') return <div className="agency-page"><p>Chargement…</p></div>;
  if (statut === 'erreur') {
    return (
      <div className="agency-page" role="alert">
        <p>Chargement impossible.</p>
        <button className="agency-btn" onClick={load}>Réessayer</button>
      </div>
    );
  }

  return (
    <div className="agency-page">
      <h1>{agency ? "Profil de l'agence" : 'Créer votre agence'}</h1>
      <form onSubmit={handleSave} className="agency-info-card">
        <div className="agency-field"><label htmlFor="agency-name">Nom</label><input {...champ('name')} maxLength={255} required /></div>
        <div className="agency-field"><label htmlFor="agency-description">Description</label><textarea {...champ('description')} rows={3} /></div>
        <div className="agency-field"><label htmlFor="agency-email">Email de contact</label><input type="email" {...champ('email')} /></div>
        <div className="agency-field"><label htmlFor="agency-phone">Téléphone</label><input type="tel" {...champ('phone')} maxLength={50} /></div>
        <div className="agency-field"><label htmlFor="agency-address">Adresse</label><input {...champ('address')} maxLength={500} /></div>
        {avis && <p className={avis.ok ? 'agency-success' : 'agency-error'} role={avis.ok ? 'status' : 'alert'}>{avis.texte}</p>}
        <button type="submit" className="agency-btn" disabled={saving}>
          {saving ? 'Enregistrement…' : agency ? 'Enregistrer' : 'Créer mon agence'}
        </button>
      </form>
    </div>
  );
};

export default AgencyProfile;
