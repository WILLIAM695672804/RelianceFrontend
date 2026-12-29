import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AgencyBadge from '../../components/common/AgencyBadge';
import api from '../../services/api';
import AdminAgencies from '../admin/AdminAgencies';
import MyAgency from './MyAgency';

vi.mock('../../services/api', () => ({ default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() } }));

const http = vi.mocked(api, true);
const agence = { id: 'a1', name: 'Froid Services', description: null, address: 'Akwa', contact_email: null, contact_phone: null };
const invitation = { id: 'i1', role: 'member', expires_at: '2027-01-12T10:00:00Z', agency: { ...agence, id: 'a2', name: 'Dépann Express' } };
const servir = (a: typeof agence | null, invitations: unknown[]) => http.get.mockImplementation((url: string) =>
    Promise.resolve({ data: { data: url === '/my-agency' ? a : invitations } }) as any);

describe('agence du technicien', () => {
    beforeEach(() => vi.clearAllMocks());

    it("accepte une invitation puis affiche l'agence rejointe", async () => {
        servir(null, [invitation]);
        http.post.mockImplementation(() => { servir(agence, []); return Promise.resolve({ data: { message: 'Bienvenue' } }) as any; });
        render(<MyAgency />);
        await userEvent.click(await screen.findByRole('button', { name: 'Accepter' }));
        expect(await screen.findByRole('heading', { name: 'Froid Services' })).toBeInTheDocument();
        expect(http.post).toHaveBeenCalledWith('/agency-invitations/i1/accept');
        expect(screen.getByRole('status')).toHaveTextContent('Bienvenue');
    });

    it('déjà membre, ne permet que le refus', async () => {
        servir(agence, [invitation]);
        http.post.mockResolvedValue({ data: { message: 'Invitation refusée.' } } as any);
        render(<MyAgency />);
        expect(await screen.findByRole('button', { name: 'Accepter' })).toBeDisabled();
        await userEvent.click(screen.getByRole('button', { name: 'Refuser' }));
        await waitFor(() => expect(http.post).toHaveBeenCalledWith('/agency-invitations/i1/decline'));
    });

    it("ne quitte l'agence qu'après confirmation", async () => {
        servir(agence, []);
        http.post.mockResolvedValue({ data: { message: "Vous avez quitté l'agence." } } as any);
        render(<MyAgency />);
        await userEvent.click(await screen.findByRole('button', { name: "Quitter l'agence" }));
        expect(http.post).not.toHaveBeenCalled();
        await userEvent.click(screen.getByRole('button', { name: 'Confirmer mon départ' }));
        await waitFor(() => expect(http.post).toHaveBeenCalledWith('/my-agency/leave'));
    });

    it("n'affiche la mention que pour un membre d'agence", () => {
        const { container, rerender } = render(<AgencyBadge agency={null} />);
        expect(container).toBeEmptyDOMElement();
        rerender(<AgencyBadge agency={agence} />);
        expect(screen.getByText(/Membre de Froid Services/)).toBeInTheDocument();
    });

    it("permet à l'administrateur de valider une agence", async () => {
        http.get.mockResolvedValue({ data: { data: [{ ...agence, members_count: 2, validated_at: null }], last_page: 1, total: 1 } } as any);
        http.put.mockResolvedValue({ data: {} } as any);
        render(<AdminAgencies />);
        await userEvent.click(await screen.findByRole('button', { name: 'Valider Froid Services' }));
        await waitFor(() => expect(http.put).toHaveBeenCalledWith('/admin/agencies/a1/validation', { validated: true }));
    });
});
