import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { getJobTracking, getQuotesForRequest, acceptQuote, rejectQuote, negotiateQuote, cancelRequest, type Quote } from '../../services/operationsService';
import { useJobChannel } from '../../hooks/useJobChannel';
import './JobTracking.css';

interface TrackingData {
    job_id: string;
    request_id?: string;
    status: string;
    phases: { title: string; status: string; notes?: string }[] | null;
    route: any;
    estimated_travel_seconds: number | null;
    started_at: string | null;
    completed_at: string | null;
    technician: { id: string; name: string };
}

const JobTracking: React.FC = () => {
    const { jobId } = useParams<{ jobId: string }>();
    const navigate = useNavigate();
    const [tracking, setTracking] = useState<TrackingData | null>(null);
    const [quotes, setQuotes] = useState<Quote[]>([]);
    const [escrow, setEscrow] = useState<'held' | 'insufficient_funds' | null>(null);
    const [loading, setLoading] = useState(true);
    const [offers, setOffers] = useState<Record<string, string>>({});
    const [notice, setNotice] = useState<string | null>(null);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        fetchTracking();
    }, [jobId]);

    // Real-time updates via WebSocket
    useJobChannel({
        jobId,
        onStatusChanged: (data) => {
            setTracking(prev => prev ? {
                ...prev,
                status: data.status,
                phases: data.phases,
                started_at: data.started_at,
                completed_at: data.completed_at,
                estimated_travel_seconds: data.estimated_travel_seconds,
            } : prev);
        },
        onPhasesUpdated: (data) => {
            setTracking(prev => prev ? { ...prev, phases: data.phases } : prev);
        },
    });

    const loadQuotes = async (requestId: string) => {
        try {
            setQuotes(await getQuotesForRequest(requestId));
        } catch {
            // les devis sont secondaires : le suivi reste affiché
        }
    };

    const fetchTracking = async () => {
        if (!jobId) return;
        try {
            const data = await getJobTracking(jobId);
            setTracking(data);
            if (data?.request_id) {
                await loadQuotes(data.request_id);
            }
        } catch {
            // silent
        } finally {
            setLoading(false);
        }
    };

    const handleAcceptQuote = async (quoteId: string) => {
        setActionLoading(true);
        try {
            const res = await acceptQuote(quoteId);
            // L'acceptation place les fonds sous séquestre si le solde le permet.
            setEscrow(res?.data?.escrow ?? null);
            if (tracking?.request_id) await loadQuotes(tracking.request_id);
        } catch (error) {
            // 402 : solde insuffisant, le devis reste à accepter après recharge.
            if (axios.isAxiosError(error) && error.response?.status === 402) setEscrow('insufficient_funds');
        } finally {
            setActionLoading(false);
        }
    };

    const failure = (error: unknown) =>
        setNotice((axios.isAxiosError(error) && error.response?.data?.message) || "L'opération a échoué. Réessayez.");

    const handleNegotiate = async (quoteId: string) => {
        setActionLoading(true);
        setNotice(null);
        try {
            await negotiateQuote(quoteId, Number(offers[quoteId]));
            if (tracking?.request_id) await loadQuotes(tracking.request_id);
        } catch (error) {
            failure(error);
        } finally {
            setActionLoading(false);
        }
    };

    const handleCancel = async () => {
        if (!tracking?.request_id) return;
        if (!window.confirm("Annuler la mission ? Si le technicien s'est déplacé, son transport lui sera versé.")) return;
        setActionLoading(true);
        setNotice(null);
        try {
            const { travel_paid } = await cancelRequest(tracking.request_id);
            setTracking(prev => prev ? { ...prev, status: 'cancelled' } : prev);
            setNotice(travel_paid ? 'Mission annulée : seul le transport a été versé.' : 'Mission annulée, sans frais.');
        } catch (error) {
            failure(error);
        } finally {
            setActionLoading(false);
        }
    };

    const handleRejectQuote = async (quoteId: string) => {
        setActionLoading(true);
        try {
            await rejectQuote(quoteId);
            if (tracking?.request_id) await loadQuotes(tracking.request_id);
        } catch {
            // silent
        } finally {
            setActionLoading(false);
        }
    };

    const statusLabels: Record<string, { label: string; icon: string; color: string }> = {
        pending: { label: 'En attente', icon: 'schedule', color: '#64748b' },
        en_route: { label: 'En route vers vous', icon: 'directions_car', color: '#2563eb' },
        arrived: { label: 'Arrive sur place', icon: 'location_on', color: '#7c3aed' },
        in_progress: { label: 'Travaux en cours', icon: 'construction', color: '#d97706' },
        completed: { label: 'Intervention terminee', icon: 'check_circle', color: '#16a34a' },
        cancelled: { label: 'Annulee', icon: 'cancel', color: '#dc2626' },
    };

    if (loading) {
        return <div className="jt-page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>Chargement du suivi...</div>;
    }

    if (!tracking) {
        return (
            <div className="jt-page">
                <div className="jt-empty">
                    <span className="material-symbols-outlined" style={{ fontSize: 56, color: '#cbd5e1' }}>search_off</span>
                    <p>Suivi non disponible.</p>
                    <button className="jt-btn-back" onClick={() => navigate(-1)}>Retour</button>
                </div>
            </div>
        );
    }

    const currentStatus = statusLabels[tracking.status] || statusLabels.pending;
    const phases = tracking.phases || [];
    const completedPhases = phases.filter(p => p.status === 'completed').length;
    const progressPercent = phases.length > 0 ? Math.round((completedPhases / phases.length) * 100) : 0;

    return (
        <div className="jt-page">
            <div className="jt-header">
                <button className="jt-back-btn" onClick={() => navigate(-1)}>
                    <span className="material-symbols-outlined">arrow_back</span>
                </button>
                <h1 className="jt-title">Suivi en direct</h1>
            </div>

            {/* Status banner */}
            <div className="jt-status-banner" style={{ borderLeftColor: currentStatus.color }}>
                <span className="material-symbols-outlined" style={{ color: currentStatus.color, fontSize: '2rem' }}>
                    {currentStatus.icon}
                </span>
                <div>
                    <h2 className="jt-status-label">{currentStatus.label}</h2>
                    <p className="jt-tech-name">Technicien: {tracking.technician.name}</p>
                    {tracking.estimated_travel_seconds && tracking.status === 'en_route' && (
                        <p className="jt-eta">Arrivee estimee: ~{Math.round(tracking.estimated_travel_seconds / 60)} min</p>
                    )}
                </div>
            </div>

            {/* Timeline */}
            <div className="jt-card">
                <h3 className="jt-card-title">
                    <span className="material-symbols-outlined">timeline</span>
                    Progression
                </h3>
                <div className="jt-timeline">
                    {['pending', 'en_route', 'arrived', 'in_progress', 'completed'].map((step, i) => {
                        const steps = ['pending', 'en_route', 'arrived', 'in_progress', 'completed'];
                        const currentIdx = steps.indexOf(tracking.status);
                        const isDone = i <= currentIdx;
                        const isCurrent = i === currentIdx;
                        const stepLabel = statusLabels[step];
                        return (
                            <div key={step} className={`jt-timeline-step ${isDone ? 'done' : ''} ${isCurrent ? 'current' : ''}`}>
                                <div className="jt-timeline-dot" style={isDone ? { background: stepLabel.color, borderColor: stepLabel.color } : {}}>
                                    {isDone && <span className="material-symbols-outlined" style={{ fontSize: 14, color: '#fff' }}>check</span>}
                                </div>
                                <span className="jt-timeline-label">{stepLabel.label}</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Phases de travail */}
            {phases.length > 0 && (
                <div className="jt-card">
                    <h3 className="jt-card-title">
                        <span className="material-symbols-outlined">checklist</span>
                        Phases de travail ({completedPhases}/{phases.length})
                    </h3>
                    <div className="jt-progress-bar">
                        <div className="jt-progress-fill" style={{ width: `${progressPercent}%` }}></div>
                    </div>
                    <div className="jt-phases">
                        {phases.map((phase, i) => (
                            <div key={i} className={`jt-phase jt-phase-${phase.status}`}>
                                <span className="material-symbols-outlined">
                                    {phase.status === 'completed' ? 'check_circle' : phase.status === 'in_progress' ? 'pending' : 'radio_button_unchecked'}
                                </span>
                                <span>{phase.title}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {escrow === 'held' && (
                <div className="jt-card" role="status">Devis accepté : le montant est placé sous séquestre jusqu'à la fin de l'intervention.</div>
            )}
            {escrow === 'insufficient_funds' && (
                <div className="jt-card" role="alert">
                    Votre solde ne permet pas le séquestre : rechargez-le, puis acceptez le devis.{' '}
                    <Link to="/espace-client/wallet">Recharger mon portefeuille</Link>
                </div>
            )}

            {notice && <div className="jt-card" role="status">{notice}</div>}
            {quotes.filter(q => q.status === 'countered').map((q) => (
                <div key={q.id} className="jt-card" role="status">
                    Vous avez proposé {Number(q.counter_amount).toLocaleString()} XAF au lieu de {Number(q.total_amount).toLocaleString()} XAF : en attente du technicien.
                </div>
            ))}

            {/* Quotes to review */}
            {quotes.filter(q => q.status === 'sent').length > 0 && (
                <div className="jt-card">
                    <h3 className="jt-card-title">
                        <span className="material-symbols-outlined">receipt_long</span>
                        Devis a valider
                    </h3>
                    {quotes.filter(q => q.status === 'sent').map((q) => (
                        <div key={q.id} className="jt-quote-review">
                            <div className="jt-quote-amount">{Number(q.total_amount).toLocaleString()} XAF</div>
                            {q.breakdown && (
                                <div className="jt-quote-breakdown">
                                    {q.breakdown.map((b, i) => (
                                        <div key={i} className="jt-breakdown-line">
                                            <span>{b.label}</span>
                                            <span>{Number(b.amount).toLocaleString()} XAF</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <div className="jt-quote-actions">
                                <input
                                    type="number"
                                    min={1}
                                    aria-label="Montant proposé (XAF)"
                                    placeholder="Votre prix (XAF)"
                                    value={offers[q.id] ?? ''}
                                    onChange={(e) => setOffers({ ...offers, [q.id]: e.target.value })}
                                />
                                <button
                                    className="jt-btn-reject"
                                    onClick={() => handleNegotiate(q.id)}
                                    disabled={actionLoading || !(Number(offers[q.id]) > 0 && Number(offers[q.id]) < Number(q.total_amount))}
                                >
                                    Négocier
                                </button>
                            </div>
                            <div className="jt-quote-actions">
                                <button className="jt-btn-reject" onClick={() => handleRejectQuote(q.id)} disabled={actionLoading}>
                                    Refuser
                                </button>
                                <button className="jt-btn-accept" onClick={() => handleAcceptQuote(q.id)} disabled={actionLoading}>
                                    Accepter le devis
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {tracking.request_id && ['pending', 'en_route', 'arrived'].includes(tracking.status) && (
                <button className="jt-btn-reject" onClick={handleCancel} disabled={actionLoading}>
                    Annuler la mission
                </button>
            )}

            {/* Completion info */}
            {tracking.status === 'completed' && (
                <div className="jt-completed">
                    <span className="material-symbols-outlined">verified</span>
                    <h3>Intervention terminee !</h3>
                    <p>Le technicien a termine l'intervention le {tracking.completed_at ? new Date(tracking.completed_at).toLocaleDateString('fr-FR') : '-'}.</p>
                </div>
            )}
        </div>
    );
};

export default JobTracking;
