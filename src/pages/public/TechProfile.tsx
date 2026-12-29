import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import AgencyBadge from '../../components/common/AgencyBadge';
import Icone from '../../components/vitrine/Icone';
import { Bouton, Section } from '../../components/vitrine/Elements';
import { getRoleDashboard } from '../../utils/roleDashboard';

interface Avis { id?: string; rating?: number | string; comment?: string; created_at?: string; reviewer?: { name?: string } }

const initiales = (nom: string) => nom.split(/\s+/).slice(0, 2).map((m) => m[0]?.toUpperCase()).join('');

const Etoiles = ({ note }: { note: number }) => (
  <>
    <span className="vt-avis-etoiles">{[1, 2, 3, 4, 5].map((n) => <Icone key={n} nom="etoile" taille={20} c1={n <= note ? '#ff6b00' : '#d6d5df'} />)}</span>
    <span className="vt-masque">{note} étoiles sur 5</span>
  </>
);

const PublicTechProfile = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, role, openAuthModal } = useAuth();
  const navigate = useNavigate();
  const { data: profil, isLoading, isError } = useQuery({
    queryKey: ['public-tech', id],
    queryFn: () => api.get(`/technicians/${id}/profile`).then((r) => r.data?.data ?? r.data),
    enabled: !!id,
  });

  const demander = () => {
    if (!isAuthenticated) openAuthModal();
    else navigate(role === 'client' ? '/espace-client/demande' : getRoleDashboard(role));
  };

  const couverture = <section className="vt-ouverture"><div className="vt-couverture"><img src="/images/vitrine/couloir-bureaux.webp" alt="" /></div></section>;

  if (isLoading || isError || !profil) {
    return (
      <>
        {couverture}
        <Section>
          {isLoading ? <p className="vt-texte" role="status">Chargement du profil…</p> : (
            <div className="vt-pile">
              <h1 className="vt-h2">Profil indisponible</h1>
              <p className="vt-texte">Ce technicien n'existe pas ou son profil ne peut pas être affiché pour le moment.</p>
              <div className="vt-boutons"><Bouton vers="/">Retour à l'accueil</Bouton></div>
            </div>
          )}
        </Section>
      </>
    );
  }

  const nom: string = profil.name ?? 'Technicien';
  const competences: { id: string; name: string }[] = profil.skills ?? [];
  const metier = competences[0]?.name ?? (typeof profil.competences === 'string' ? profil.competences : 'Professionnel');
  const { city: ville, radius: rayon } = profil.service_perimeter ?? {};
  const avis: Avis[] = profil.recent_reviews ?? [];
  const note = Number(profil.rating ?? 0).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <>
      {couverture}
      <div className="vt-fiche-tete">
        <div className="vt-fiche-photo">{profil.avatar_url ? <img src={profil.avatar_url} alt={`Portrait de ${nom}`} /> : <span aria-hidden="true">{initiales(nom)}</span>}</div>
        <div className="vt-fiche-infos">
          <div className="vt-fiche-identite">
            <div className="vt-fiche-nom">
              <h1>{nom}</h1>
              {profil.verified && <span className="vt-verifie"><Icone nom="bouclier" taille={18} c1="#00492f" c2="#00492f" />Identité vérifiée</span>}
            </div>
            <p>{metier}</p>
            <AgencyBadge agency={profil.agency} />
            <div className="vt-fiche-reperes">
              <span><Icone nom="etoile" taille={20} />{note} ({profil.num_reviews ?? 0} avis)</span>
              {ville && <span><Icone nom="epingle" taille={20} c1="#2b2a36" c2="#ff6b00" />{ville}{rayon ? ` (intervient à ${rayon} km)` : ''}</span>}
            </div>
          </div>
          <div className="vt-boutons vt-boutons--pile">
            <button type="button" className="vt-bouton" onClick={demander}>Demander un devis</button>
            {!isAuthenticated && <button type="button" className="vt-bouton vt-bouton--gris" onClick={openAuthModal}>Message</button>}
          </div>
        </div>
      </div>
      <div className="vt-duo vt-duo--haut vt-fiche-corps">
        <div className="vt-pile" style={{ gap: 48 }}>
          <div className="vt-pile vt-pile--serree">
            <h2>À propos</h2>
            <p className="vt-texte">{profil.bio || "Ce professionnel n'a pas encore renseigné de description."}</p>
          </div>
          {competences.length > 0 && (
            <div className="vt-pile vt-pile--serree"><h2>Compétences</h2><ul className="vt-etiquettes">{competences.map((c) => <li key={c.id}>{c.name}</li>)}</ul></div>
          )}
        </div>
        <div className="vt-pile vt-pile--serree">
          <h2>Avis clients récents</h2>
          {avis.length === 0 ? <p className="vt-texte">Aucun avis pour le moment.</p> : (
            <ul className="vt-avis">
              {avis.map((a, i) => (
                <li key={a.id ?? i}>
                  <div><Etoiles note={Math.round(Number(a.rating) || 0)} /></div>
                  {a.comment && <p>{a.comment}</p>}
                  <small>{a.reviewer?.name ?? 'Client'}{a.created_at ? `, ${new Date(a.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}</small>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
};

export default PublicTechProfile;
