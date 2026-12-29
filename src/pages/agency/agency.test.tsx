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

const servir = (a: typeof agence | null) => http.get.mockImplementation((url: string) =>
    Promise.resolve({ data: url === '/my-agency' ? { data: a } : { data: equipe } }) as any);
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

    it("affiche le refus du serveur à l'ajout d'un membre", async () => {
        servir(agence);
        http.post.mockRejectedValue({ response: { data: { message: 'Seul un technicien au compte actif peut rejoindre une agence.' } } });
        afficher(<AgencyMembers />);
        await userEvent.click(await screen.findByRole('button', { name: 'Ajouter un technicien' }));
        await userEvent.type(screen.getByLabelText('Identifiant du technicien'), 'x');
        await userEvent.click(screen.getByRole('button', { name: 'Ajouter' }));
        expect(await screen.findByRole('alert')).toHaveTextContent('Seul un technicien');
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
