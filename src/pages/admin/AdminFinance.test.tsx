import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const svc = vi.hoisted(() => ({
    getFinanceSummary: vi.fn(), getFinanceAccounts: vi.fn(), getFinanceMovements: vi.fn(), getFinanceHolds: vi.fn(),
    creditAccount: vi.fn(), getPendingPayouts: vi.fn(), approvePayout: vi.fn(), rejectPayout: vi.fn(),
}));
vi.mock('../../services/adminService', () => ({ default: svc }));

import AdminFinance from './AdminFinance';

const alice = { id: 'u1', name: 'Alice', email: 'alice@test.local', phone: null, role: 'client', is_active: true, balance: 10000, held: 3000, available: 7000, total_in: 20000, total_out: 10000 };
const page = (data: unknown[]) => ({ data, current_page: 1, last_page: 1, total: data.length });

describe('AdminFinance', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        svc.getFinanceSummary.mockResolvedValue({ data: { balances: 19000, held: 3000, recharges: 0, admin_credits: 20000, withdrawals: 0, commissions: 1000, pending_withdrawals: { count: 1, amount: 5000 } } });
        svc.getFinanceAccounts.mockResolvedValue(page([alice, { ...alice, id: 'u2', name: 'Bob', is_active: false }]));
        svc.getFinanceMovements.mockResolvedValue(page([{ id: 'm1', account: alice, counterpart: null, type: 'credit', source: 'admin_credit', method: null, amount: 20000, fees: 0, balance_after: 20000, reason: 'Dépôt', admin: 'Chef', created_at: '2026-12-27T10:00:00Z' }]));
        svc.getFinanceHolds.mockResolvedValue(page([{ id: 'h1', account: alice, kind: 'travel', amount: 3000, created_at: '2026-12-27T10:00:00Z' }]));
        svc.getPendingPayouts.mockResolvedValue({ data: [{ id: 'p1', payee: { id: 't1', name: 'Tech', email: 't@test.local' }, method: 'momo', amount: 5000, metadata: { fees: 250, net_amount: 4750, phone_number: '670000000' }, created_at: '2026-12-27T10:00:00Z' }] });
    });

    const saisir = async (montant = '5000') => {
        render(<AdminFinance />);
        fireEvent.click((await screen.findAllByText('Recharger'))[0]);
        fireEvent.change(screen.getByLabelText('Montant (XAF)'), { target: { value: montant } });
        fireEvent.change(screen.getByLabelText('Motif, visible par le titulaire'), { target: { value: 'Dépôt en espèces' } });
    };

    it('affiche les totaux et les comptes, et interdit la recharge d’un compte désactivé', async () => {
        render(<AdminFinance />);
        expect(await screen.findByText('Alice')).toBeInTheDocument();
        expect(await screen.findByText('Commissions prélevées')).toBeInTheDocument();
        expect(screen.getAllByText('Recharger')[1]).toBeDisabled();
    });

    it('ne crédite qu’après confirmation, et conserve la même opération lors d’un nouvel essai', async () => {
        svc.creditAccount.mockRejectedValueOnce(new Error('réseau')).mockResolvedValueOnce({ data: { balance: 15000 } });
        await saisir();
        fireEvent.click(screen.getByText('Continuer'));
        expect(svc.creditAccount).not.toHaveBeenCalled();

        fireEvent.click(screen.getByText('Confirmer la recharge'));
        await screen.findByRole('alert');
        fireEvent.click(screen.getByText('Confirmer la recharge'));

        expect(await screen.findByRole('status')).toHaveTextContent('Alice a été crédité');
        const [[id, premier], [, second]] = svc.creditAccount.mock.calls;
        expect(id).toBe('u1');
        expect(premier).toMatchObject({ amount: 5000, reason: 'Dépôt en espèces' });
        expect(second.operation_id).toBe(premier.operation_id);
        await waitFor(() => expect(svc.getFinanceSummary).toHaveBeenCalledTimes(2));
    });

    it('refuse un montant inférieur au minimum', async () => {
        await saisir('50');
        expect(screen.getByText('Continuer')).toBeDisabled();
    });

    it('ouvre les mouvements d’un compte', async () => {
        render(<AdminFinance />);
        fireEvent.click((await screen.findAllByText('Mouvements', { selector: 'td button' }))[0]);
        expect(await screen.findByText('Recharge par un administrateur')).toBeInTheDocument();
        expect(svc.getFinanceMovements).toHaveBeenLastCalledWith(expect.objectContaining({ user_id: 'u1' }));
        expect(screen.getByText('par Chef · Dépôt')).toBeInTheDocument();
    });

    it('liste les fonds bloqués', async () => {
        render(<AdminFinance />);
        fireEvent.click(screen.getByRole('tab', { name: 'Fonds bloqués' }));
        expect(await screen.findByText('Transport')).toBeInTheDocument();
    });

    it('fait confirmer un retrait en rappelant la somme nette à verser', async () => {
        svc.approvePayout.mockResolvedValue({});
        render(<AdminFinance />);
        fireEvent.click(screen.getByRole('tab', { name: 'Retraits à traiter' }));
        fireEvent.click(await screen.findByText('Approuver'));
        expect(within(screen.getByRole('dialog')).getByText(/4.750 XAF/)).toBeInTheDocument();
        fireEvent.click(screen.getByText('Confirmer le débit'));
        await waitFor(() => expect(svc.approvePayout).toHaveBeenCalledWith('p1'));
    });

    it('propose de réessayer après un échec de chargement', async () => {
        svc.getFinanceAccounts.mockRejectedValueOnce(new Error('500'));
        render(<AdminFinance />);
        fireEvent.click(await screen.findByText('Réessayer'));
        expect(await screen.findByText('Alice')).toBeInTheDocument();
    });
});
