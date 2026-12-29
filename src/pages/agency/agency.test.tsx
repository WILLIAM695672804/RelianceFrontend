import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import api from '../../services/api';
import AgencyDashboard from './AgencyDashboard';
import AgencyMembers from './AgencyMembers';
import AgencyProfile from './AgencyProfile';

vi.mock('../../services/api', () => ({ default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() } }));
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));

const http = vi.mocked(api, true);
const agence = { id: 'a1', name: 'Froid Services', description: null, address: 'Akwa', contact_email: 'a@test.local', contact_phone: null };
const membre = (id: string, name: string, role: string) => ({ id: `m-${id}`, user_id: id, role, joined_at: '2026-12-29T10:00:00Z', user: { id, name, avatar_url: null, verified: true } });
const equipe = [membre('u1', 'Responsable', 'admin'), membre('u2', 'Paul Démo', 'member')];

const paul = { id: 'u3', name: 'Paul Annuaire', skills: [{ name: 'Froid' }], location: { city: 'Douala' } };
const invitation = (id: string, status: string) => ({ id, contact: `${id}@test.local`, technician: null, role: 'member', status, expires_at: '2027-01-12T10:00:00Z' });
const invitations = [invitation('attente', 'pending'), invitation('refus', 'declined')];

const servir = (a: typeof agence | null) => http.get.mockImplementation((url: string) =>
    Promise.resolve({ data: { data: url === '/my-agency' ? a : url === '/technicians' ? [paul] : url.endsWith('/invitations') ? invitations : equipe } }) as any);
const afficher = (page: React.ReactElement) => render(<MemoryRouter>{page}</MemoryRouter>);

describe('espace agence', () => {
    beforeEach(() => vi.clearAllMocks());

    it("invite à créer l'agence lorsque le compte n'en a pas", async () => {
        servir(null);
        afficher(<AgencyDashboard />);
        expect(await screen.findByRole('link', { name: 'Créer mon agence' })).toHaveAttribute('href', '/agence/profil');
    });

    it('distingue un échec de chargement et permet de réessayer', async () => {
        http.get.mockRejectedValueOnce(new Error('réseau'));
        afficher(<AgencyDashboard />);
        await screen.findByRole('alert');
        servir(agence);
        await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
        expect(await screen.findByRole('heading', { name: 'Froid Services' })).toBeInTheDocument();
        expect(screen.getByText('Techniciens').previousSibling).toHaveTextContent('1');
    });

    it("crée l'agence puis la met à jour, avec les champs attendus par le serveur", async () => {
        servir(null);
        http.post.mockResolvedValue({ data: { data: agence } } as any);
        http.put.mockResolvedValue({ data: { data: { ...agence, contact_phone: '+237690000000' } } } as any);
        afficher(<AgencyProfile />);
        await userEvent.type(await screen.findByLabelText('Nom'), 'Froid Services');
        await userEvent.click(screen.getByRole('button', { name: 'Créer mon agence' }));
        expect(await screen.findByRole('status')).toHaveTextContent('Agence créée');

        await userEvent.type(screen.getByLabelText('Téléphone'), '+237690000000');
        await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
        await waitFor(() => expect(http.put).toHaveBeenCalledWith('/agencies/a1', {
            name: 'Froid Services', description: '', address: 'Akwa', phone: '+237690000000', email: 'a@test.local',
        }));
    });

    it("invite par contact et affiche le refus du serveur", async () => {
        servir(agence);
        http.post.mockRejectedValue({ response: { data: { message: 'Une invitation est déjà en attente pour ce technicien.' } } });
        afficher(<AgencyMembers />);
        await userEvent.click(await screen.findByRole('button', { name: 'Inviter un technicien' }));
        await userEvent.type(screen.getByLabelText('Ou inviter par e-mail ou téléphone'), '690000000');
        await userEvent.click(screen.getByRole('button', { name: "Envoyer l'invitation" }));
        expect(await screen.findByRole('alert')).toHaveTextContent('déjà en attente');
        expect(http.post).toHaveBeenCalledWith('/agencies/a1/invitations', { contact: '690000000' });
    });

    it("invite un technicien trouvé par son nom", async () => {
        servir(agence);
        http.post.mockResolvedValue({ data: { message: 'Invitation envoyée : le technicien doit la confirmer.' } } as any);
        afficher(<AgencyMembers />);
        await userEvent.click(await screen.findByRole('button', { name: 'Inviter un technicien' }));
        await userEvent.type(screen.getByLabelText('Chercher par nom'), 'Paul');
        await userEvent.click(screen.getByRole('button', { name: 'Rechercher' }));
        await userEvent.click(await screen.findByRole('button', { name: 'Inviter Paul Annuaire' }));
        expect(await screen.findByRole('status')).toHaveTextContent('Invitation envoyée');
        expect(http.post).toHaveBeenCalledWith('/agencies/a1/invitations', { user_id: 'u3' });
    });

    it("suit les invitations et n'annule que celles en attente", async () => {
        servir(agence);
        http.delete.mockResolvedValue({ data: {} } as any);
        afficher(<AgencyMembers />);
        expect(await screen.findByText('Invitation refusée')).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: "Annuler l'invitation" }));
        await waitFor(() => expect(http.delete).toHaveBeenCalledWith('/agencies/a1/invitations/attente'));
    });

    it('retire un technicien après confirmation, jamais soi-même', async () => {
        servir(agence);
        http.delete.mockResolvedValue({ data: {} } as any);
        afficher(<AgencyMembers />);
        await userEvent.click(await screen.findByRole('button', { name: 'Retirer' }));
        expect(http.delete).not.toHaveBeenCalled();
        await userEvent.click(screen.getByRole('button', { name: 'Confirmer le retrait' }));
        await waitFor(() => expect(http.delete).toHaveBeenCalledWith('/agencies/a1/members/u2'));
    });
});
