import React, { useCallback, useEffect, useRef, useState } from 'react';
import adminService from '../../services/adminService';
import type { FinanceAccount, FinanceHold, FinanceMovement, FinancePerson, FinanceSummary, Payout } from '../../services/adminService';
import { formatDateTime, formatXAF } from '../../utils/format';
import './Admin.css';
import './AdminFinance.css';

type Onglet = 'comptes' | 'mouvements' | 'bloques' | 'retraits';

const ONGLETS: { id: Onglet; label: string }[] = [
    { id: 'comptes', label: 'Comptes' },
    { id: 'mouvements', label: 'Mouvements' },
    { id: 'bloques', label: 'Fonds bloqués' },
    { id: 'retraits', label: 'Retraits à traiter' },
];

const SOURCES: Record<string, string> = {
    admin_credit: 'Recharge par un administrateur',
    gateway_callback: 'Recharge',
    confirmation: 'Recharge',
    recharge: 'Recharge',
    withdrawal_approved: 'Retrait',
    mission: 'Paiement de mission',
};
const MOTIFS: Record<string, string> = { invoice: 'Facture de mission', travel: 'Transport', diagnostic: 'Diagnostic' };
const METHODES: Record<string, string> = { momo: 'MTN MoMo', om: 'Orange Money', card: 'Carte bancaire', bank_transfer: 'Virement', wallet: 'Portefeuille' };

const messageOf = (e: any, defaut: string) => e?.response?.data?.message || defaut;

/** Identifiant de saisie ; `crypto.randomUUID` n'existe pas hors HTTPS. */
const nouvelleOperation = (): string =>
    crypto.randomUUID?.() ??
    '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
        (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))).toString(16));

const Personne: React.FC<{ p: FinancePerson | null | undefined }> = ({ p }) =>
    p ? <><div className="fin-name">{p.name}</div><div className="fin-sub">{p.email}</div></> : <>—</>;

/** Page de liste chargée depuis le serveur ; une réponse périmée ne remplace jamais la plus récente. */
function useListe<T>(charger: (page: number) => Promise<{ data: T[]; last_page: number; total: number }>) {
    const [etat, setEtat] = useState<{ lignes: T[]; dernier: number; total: number; statut: 'attente' | 'pret' | 'erreur' }>({ lignes: [], dernier: 1, total: 0, statut: 'attente' });
    const [page, setPage] = useState(1);
    const tour = useRef(0);

    const recharger = useCallback(async () => {
        const numero = ++tour.current;
        setEtat((e) => ({ ...e, statut: 'attente' }));
        try {
            const r = await charger(page);
            if (numero === tour.current) setEtat({ lignes: r.data, dernier: r.last_page, total: r.total, statut: 'pret' });
        } catch {
            if (numero === tour.current) setEtat((e) => ({ ...e, statut: 'erreur' }));
        }
    }, [charger, page]);

    useEffect(() => { recharger(); }, [recharger]);
    return { ...etat, page, setPage, recharger };
}

const Tableau: React.FC<{ liste: ReturnType<typeof useListe<any>>; entetes: string[]; vide: string; children: React.ReactNode }> = ({ liste, entetes, vide, children }) => (
    <div className="adm-glass adm-table-card">
        {liste.statut === 'attente' ? (
            <div className="adm-loading fin-loading"><div className="adm-spinner"></div></div>
        ) : liste.statut === 'erreur' ? (
            <div className="adm-empty" role="alert">
                <p>Chargement impossible.</p>
                <button className="adm-btn adm-btn-outline" onClick={liste.recharger}>Réessayer</button>
            </div>
        ) : liste.lignes.length === 0 ? (
            <div className="adm-empty"><p>{vide}</p></div>
        ) : (
            <>
                <div className="fin-scroll">
                    <table className="adm-table">
                        <thead><tr>{entetes.map((e) => <th key={e}>{e}</th>)}</tr></thead>
                        <tbody>{children}</tbody>
                    </table>
                </div>
                {liste.dernier > 1 && (
                    <div className="adm-pagination">
                        <button disabled={liste.page <= 1} onClick={() => liste.setPage(liste.page - 1)}>Précédent</button>
                        <span>Page {liste.page} / {liste.dernier}</span>
                        <button disabled={liste.page >= liste.dernier} onClick={() => liste.setPage(liste.page + 1)}>Suivant</button>
                    </div>
                )}
            </>
        )}
    </div>
);

/** Recharge manuelle : saisie, puis confirmation explicite du titulaire et du montant. */
const RechargeModal: React.FC<{ compte: FinanceAccount; onClose: () => void; onDone: (message: string) => void }> = ({ compte, onClose, onDone }) => {
    const [montant, setMontant] = useState('');
    const [motif, setMotif] = useState('');
    const [confirme, setConfirme] = useState(false);
    const [envoi, setEnvoi] = useState(false);
    const [erreur, setErreur] = useState<string | null>(null);
    const operation = useRef(nouvelleOperation());
    const somme = Number(montant);
    const valide = Number.isInteger(somme) && somme >= 100 && motif.trim().length >= 3;

    const soumettre = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!valide) return;
        if (!confirme) { setConfirme(true); return; }
        setEnvoi(true);
        setErreur(null);
        try {
            const r = await adminService.creditAccount(compte.id, { amount: somme, reason: motif.trim(), operation_id: operation.current });
            onDone(`${compte.name} a été crédité de ${formatXAF(somme)}. Nouveau solde : ${formatXAF(r.data.balance)}.`);
        } catch (err: any) {
            setErreur(messageOf(err, 'La recharge n’a pas abouti. Vous pouvez réessayer : elle ne sera pas créditée deux fois.'));
            setEnvoi(false);
        }
    };

    return (
        <div className="adm-modal-overlay" onClick={() => !envoi && onClose()}>
            <div className="adm-modal" role="dialog" aria-modal="true" aria-label="Recharger un compte" onClick={(e) => e.stopPropagation()}>
                <form onSubmit={soumettre}>
                    <div className="adm-modal-header"><h3>Recharger un compte</h3></div>
                    <div className="adm-modal-body">
                        <div className="adm-detail-row"><span className="adm-detail-label">Titulaire</span><span className="adm-detail-value">{compte.name}</span></div>
                        <div className="adm-detail-row"><span className="adm-detail-label">Adresse</span><span className="adm-detail-value">{compte.email}</span></div>
                        <div className="adm-detail-row"><span className="adm-detail-label">Solde actuel</span><span className="adm-detail-value">{formatXAF(compte.balance)}</span></div>
                        {confirme ? (
                            <p className="fin-confirm">Créditer <strong>{compte.name}</strong> de <strong>{formatXAF(somme)}</strong> ? Cette opération est immédiate. Motif : {motif.trim()}</p>
                        ) : (
                            <>
                                <label className="fin-field">Montant (XAF)
                                    <input type="number" inputMode="numeric" min={100} step={1} required value={montant} onChange={(e) => setMontant(e.target.value)} />
                                </label>
                                <label className="fin-field">Motif, visible par le titulaire
                                    <input type="text" minLength={3} maxLength={255} required placeholder="Ex. : dépôt en espèces à l’agence" value={motif} onChange={(e) => setMotif(e.target.value)} />
                                </label>
                            </>
                        )}
                        {erreur && <p className="fin-error" role="alert">{erreur}</p>}
                    </div>
                    <div className="adm-modal-footer">
                        <button type="button" className="adm-btn adm-btn-outline" disabled={envoi} onClick={() => (confirme ? setConfirme(false) : onClose())}>{confirme ? 'Modifier' : 'Annuler'}</button>
                        <button type="submit" className="adm-btn adm-btn-primary" disabled={!valide || envoi}>{envoi ? 'Envoi…' : confirme ? 'Confirmer la recharge' : 'Continuer'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const Comptes: React.FC<{ onMouvements: (p: FinancePerson) => void; onChange: (message: string) => void }> = ({ onMouvements, onChange }) => {
    const [saisie, setSaisie] = useState('');
    const [recherche, setRecherche] = useState('');
    const [role, setRole] = useState('');
    const [compte, setCompte] = useState<FinanceAccount | null>(null);
    const liste = useListe<FinanceAccount>(useCallback((page) => adminService.getFinanceAccounts({ page, search: recherche || undefined, role: role || undefined }), [recherche, role]));
    const { setPage } = liste;

    useEffect(() => {
        const t = setTimeout(() => { setRecherche(saisie.trim()); setPage(1); }, 400);
        return () => clearTimeout(t);
    }, [saisie, setPage]);

    return (
        <>
            <div className="adm-filters">
                <input className="adm-search-input" type="search" aria-label="Rechercher un compte" placeholder="Nom, adresse ou téléphone" value={saisie} onChange={(e) => setSaisie(e.target.value)} />
                <select className="adm-select" aria-label="Type de compte" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
                    <option value="">Tous les comptes</option>
                    <option value="client">Clients</option>
                    <option value="technicien">Techniciens</option>
                    <option value="agence">Agences</option>
                </select>
            </div>
            <Tableau liste={liste} vide="Aucun compte trouvé" entetes={['Titulaire', 'Type', 'Solde', 'Bloqué', 'Disponible', 'Entrées', 'Sorties', 'Actions']}>
                {liste.lignes.map((c) => (
                    <tr key={c.id}>
                        <td><Personne p={c} /></td>
                        <td><span className={`adm-role-badge ${c.role ?? ''}`}>{c.role ?? '—'}</span></td>
                        <td className="fin-num"><strong>{formatXAF(c.balance)}</strong></td>
                        <td className="fin-num">{formatXAF(c.held)}</td>
                        <td className="fin-num">{formatXAF(c.available)}</td>
                        <td className="fin-num fin-in">{formatXAF(c.total_in)}</td>
                        <td className="fin-num fin-out">{formatXAF(c.total_out)}</td>
                        <td>
                            <div className="fin-actions">
                                <button className="adm-btn adm-btn-primary adm-btn-sm" disabled={!c.is_active} title={c.is_active ? undefined : 'Compte désactivé'} onClick={() => setCompte(c)}>Recharger</button>
                                <button className="adm-btn adm-btn-outline adm-btn-sm" onClick={() => onMouvements(c)}>Mouvements</button>
                            </div>
                        </td>
                    </tr>
                ))}
            </Tableau>
            {compte && <RechargeModal compte={compte} onClose={() => setCompte(null)} onDone={(m) => { setCompte(null); liste.recharger(); onChange(m); }} />}
        </>
    );
};

const Mouvements: React.FC<{ titulaire: FinancePerson | null; onReset: () => void }> = ({ titulaire, onReset }) => {
    const [type, setType] = useState('');
    const [du, setDu] = useState('');
    const [au, setAu] = useState('');
    const liste = useListe<FinanceMovement>(useCallback((page) => adminService.getFinanceMovements({
        page, user_id: titulaire?.id, type: type || undefined, from: du || undefined, to: au || undefined,
    }), [titulaire, type, du, au]));
    const filtrer = (action: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { action(e.target.value); liste.setPage(1); };

    return (
        <>
            <div className="adm-filters">
                {titulaire && <button className="adm-btn adm-btn-outline" onClick={() => { onReset(); liste.setPage(1); }}>{titulaire.name} ✕</button>}
                <select className="adm-select" aria-label="Sens du mouvement" value={type} onChange={filtrer(setType)}>
                    <option value="">Entrées et sorties</option>
                    <option value="credit">Entrées</option>
                    <option value="debit">Sorties</option>
                </select>
                <label className="fin-date">Du <input type="date" value={du} onChange={filtrer(setDu)} /></label>
                <label className="fin-date">Au <input type="date" value={au} onChange={filtrer(setAu)} /></label>
            </div>
            <Tableau liste={liste} vide="Aucun mouvement" entetes={['Date', 'Compte', 'Nature', 'Contrepartie', 'Montant', 'Commission', 'Solde après']}>
                {liste.lignes.map((m) => (
                    <tr key={m.id}>
                        <td className="fin-date-cell">{formatDateTime(m.created_at)}</td>
                        <td><Personne p={m.account} /></td>
                        <td>
                            <div className="fin-name">{(m.source && SOURCES[m.source]) || m.source || 'Mouvement'}</div>
                            <div className="fin-sub">{[m.method && (METHODES[m.method] ?? m.method), m.admin && `par ${m.admin}`, m.reason].filter(Boolean).join(' · ')}</div>
                        </td>
                        <td><Personne p={m.counterpart} /></td>
                        <td className={`fin-num ${m.type === 'credit' ? 'fin-in' : 'fin-out'}`}><strong>{m.type === 'credit' ? '+' : '−'} {formatXAF(m.amount)}</strong></td>
                        <td className="fin-num">{m.fees > 0 ? formatXAF(m.fees) : '—'}</td>
                        <td className="fin-num">{formatXAF(m.balance_after)}</td>
                    </tr>
                ))}
            </Tableau>
        </>
    );
};

const Bloques: React.FC = () => {
    const liste = useListe<FinanceHold>(useCallback((page) => adminService.getFinanceHolds({ page }), []));
    return (
        <Tableau liste={liste} vide="Aucun fonds bloqué" entetes={['Depuis le', 'Compte', 'Motif', 'Montant']}>
            {liste.lignes.map((h) => (
                <tr key={h.id}>
                    <td className="fin-date-cell">{formatDateTime(h.created_at)}</td>
                    <td><Personne p={h.account} /></td>
                    <td>{MOTIFS[h.kind] ?? 'Garantie de paiement'}</td>
                    <td className="fin-num"><strong>{formatXAF(h.amount)}</strong></td>
                </tr>
            ))}
        </Tableau>
    );
};

const Retraits: React.FC<{ onChange: (message: string) => void }> = ({ onChange }) => {
    const [choix, setChoix] = useState<{ payout: Payout; approuver: boolean } | null>(null);
    const [motif, setMotif] = useState('');
    const [envoi, setEnvoi] = useState(false);
    const [erreur, setErreur] = useState<string | null>(null);
    const liste = useListe<Payout>(useCallback(async (page) => {
        const r = await adminService.getPendingPayouts({ page });
        return { data: r.data, last_page: r.meta?.last_page ?? 1, total: r.meta?.total ?? r.data.length };
    }, []));
    const net = (p: Payout) => p.metadata?.net_amount ?? p.amount;

    const traiter = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!choix) return;
        setEnvoi(true);
        setErreur(null);
        try {
            if (choix.approuver) await adminService.approvePayout(choix.payout.id);
            else await adminService.rejectPayout(choix.payout.id, motif.trim());
            onChange(choix.approuver ? 'Retrait approuvé et portefeuille débité.' : 'Retrait refusé.');
            setChoix(null);
            liste.recharger();
        } catch (err: any) {
            setErreur(messageOf(err, 'Opération impossible.'));
        } finally {
            setEnvoi(false);
        }
    };

    return (
        <>
            <Tableau liste={liste} vide="Aucun retrait à traiter" entetes={['Demandé le', 'Bénéficiaire', 'Moyen', 'Montant', 'Frais', 'À verser', 'Actions']}>
                {liste.lignes.map((p) => (
                    <tr key={p.id}>
                        <td className="fin-date-cell">{formatDateTime(p.created_at)}</td>
                        <td><Personne p={p.payee} /></td>
                        <td><div className="fin-name">{METHODES[p.method] ?? p.method}</div><div className="fin-sub">{p.metadata?.phone_number}</div></td>
                        <td className="fin-num">{formatXAF(p.amount)}</td>
                        <td className="fin-num">{formatXAF(p.metadata?.fees ?? 0)}</td>
                        <td className="fin-num"><strong>{formatXAF(net(p))}</strong></td>
                        <td>
                            <div className="fin-actions">
                                <button className="adm-btn adm-btn-success adm-btn-sm" onClick={() => { setErreur(null); setChoix({ payout: p, approuver: true }); }}>Approuver</button>
                                <button className="adm-btn adm-btn-danger adm-btn-sm" onClick={() => { setErreur(null); setMotif(''); setChoix({ payout: p, approuver: false }); }}>Refuser</button>
                            </div>
                        </td>
                    </tr>
                ))}
            </Tableau>
            {choix && (
                <div className="adm-modal-overlay" onClick={() => !envoi && setChoix(null)}>
                    <div className="adm-modal" role="dialog" aria-modal="true" aria-label="Traiter un retrait" onClick={(e) => e.stopPropagation()}>
                        <form onSubmit={traiter}>
                            <div className="adm-modal-header"><h3>{choix.approuver ? 'Approuver le retrait' : 'Refuser le retrait'}</h3></div>
                            <div className="adm-modal-body">
                                {choix.approuver ? (
                                    <p className="fin-confirm">
                                        Le portefeuille de <strong>{choix.payout.payee?.name}</strong> sera débité de <strong>{formatXAF(choix.payout.amount)}</strong>.
                                        Le versement n’est pas automatique : envoyez vous-même <strong>{formatXAF(net(choix.payout))}</strong> au bénéficiaire.
                                    </p>
                                ) : (
                                    <label className="fin-field">Motif du refus
                                        <input type="text" required maxLength={500} value={motif} onChange={(e) => setMotif(e.target.value)} />
                                    </label>
                                )}
                                {erreur && <p className="fin-error" role="alert">{erreur}</p>}
                            </div>
                            <div className="adm-modal-footer">
                                <button type="button" className="adm-btn adm-btn-outline" disabled={envoi} onClick={() => setChoix(null)}>Annuler</button>
                                <button type="submit" className={`adm-btn ${choix.approuver ? 'adm-btn-success' : 'adm-btn-danger'}`} disabled={envoi}>{choix.approuver ? 'Confirmer le débit' : 'Confirmer le refus'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

const AdminFinance: React.FC = () => {
    const [onglet, setOnglet] = useState<Onglet>('comptes');
    const [titulaire, setTitulaire] = useState<FinancePerson | null>(null);
    const [resume, setResume] = useState<FinanceSummary | null>(null);
    const [avis, setAvis] = useState<string | null>(null);

    const chargerResume = useCallback(() => {
        adminService.getFinanceSummary().then((r) => setResume(r.data)).catch(() => setResume(null));
    }, []);
    useEffect(() => { chargerResume(); }, [chargerResume]);
    const signaler = (message: string) => { setAvis(message); chargerResume(); };

    const cartes = resume ? [
        { label: 'Soldes des comptes', valeur: resume.balances, detail: `dont ${formatXAF(resume.held)} bloqués` },
        { label: 'Entrées', valeur: resume.recharges + resume.admin_credits, detail: `dont ${formatXAF(resume.admin_credits)} par un administrateur` },
        { label: 'Sorties', valeur: resume.withdrawals, detail: `${resume.pending_withdrawals.count} retrait(s) à traiter : ${formatXAF(resume.pending_withdrawals.amount)}` },
        { label: 'Commissions prélevées', valeur: resume.commissions, detail: 'revenus de la plateforme' },
    ] : [];

    return (
        <div className="adm-dashboard">
            {cartes.length > 0 && (
                <div className="adm-kpi-grid">
                    {cartes.map((c) => (
                        <div key={c.label} className="adm-glass adm-kpi-card">
                            <p className="adm-kpi-label">{c.label}</p>
                            <p className="adm-kpi-value fin-kpi">{formatXAF(c.valeur)}</p>
                            <p className="fin-sub">{c.detail}</p>
                        </div>
                    ))}
                </div>
            )}
            {avis && <p className="fin-notice" role="status">{avis}</p>}
            <div className="fin-tabs" role="tablist">
                {ONGLETS.map((o) => (
                    <button key={o.id} role="tab" aria-selected={onglet === o.id} className={onglet === o.id ? 'active' : ''} onClick={() => { setOnglet(o.id); setAvis(null); }}>{o.label}</button>
                ))}
            </div>
            {onglet === 'comptes' && <Comptes onMouvements={(p) => { setTitulaire(p); setAvis(null); setOnglet('mouvements'); }} onChange={signaler} />}
            {onglet === 'mouvements' && <Mouvements titulaire={titulaire} onReset={() => setTitulaire(null)} />}
            {onglet === 'bloques' && <Bloques />}
            {onglet === 'retraits' && <Retraits onChange={signaler} />}
        </div>
    );
};

export default AdminFinance;
