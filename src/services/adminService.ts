import api from './api';

export interface AdminStats {
    total_users: number;
    total_clients: number;
    total_technicians: number;
    total_agencies: number;
    pending_technicians: number;
    pending_kyc: number;
    active_users: number;
    inactive_users: number;
    new_users_this_month: number;
    total_requests: number;
    pending_requests: number;
    recent_users: {
        id: string;
        name: string;
        email: string;
        role: string;
        is_active: boolean;
        created_at: string;
    }[];
}

export interface AdminUser {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    is_active: boolean;
    verified: boolean;
    email_verified_at: string | null;
    avatar_url: string | null;
    created_at: string;
    roles: { id: number; name: string }[];
    kyc_documents?: KycDocument[];
    wallet?: { balance: number; currency: string };
}

export interface KycDocument {
    id: string;
    user_id: string;
    type: string;
    file_path: string;
    status: 'pending' | 'approved' | 'rejected';
    rejection_reason: string | null;
    validated_by: string | null;
    url: string;
    created_at: string;
    user?: {
        id: string;
        name: string;
        email: string;
    };
}

export interface PaginatedResponse<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

export interface FinancePerson { id: string; name: string; email: string }
export interface FinancePage<T> { data: T[]; current_page: number; last_page: number; total: number }

export interface FinanceSummary {
    balances: number;
    held: number;
    recharges: number;
    admin_credits: number;
    withdrawals: number;
    commissions: number;
    pending_withdrawals: { count: number; amount: number };
}

export interface FinanceAccount extends FinancePerson {
    phone: string | null;
    role: string | null;
    is_active: boolean;
    balance: number;
    held: number;
    available: number;
    total_in: number;
    total_out: number;
}

export interface FinanceMovement {
    id: string;
    account: FinancePerson | null;
    counterpart: FinancePerson | null;
    type: 'credit' | 'debit' | string;
    source: string | null;
    method: string | null;
    amount: number;
    fees: number;
    balance_after: number;
    reason: string | null;
    admin: string | null;
    created_at: string;
}

export interface FinanceHold { id: string; account: FinancePerson | null; kind: string; amount: number; created_at: string }

export interface Payout {
    id: string;
    payee?: FinancePerson | null;
    method: string;
    amount: number;
    metadata: { phone_number?: string | null; fees?: number; net_amount?: number } | null;
    created_at: string;
}

const adminService = {
    // Supervision des fonds
    async getFinanceSummary(): Promise<{ data: FinanceSummary }> {
        return (await api.get('/admin/finance/summary')).data;
    },

    async getFinanceAccounts(params?: { search?: string; role?: string; page?: number }): Promise<FinancePage<FinanceAccount>> {
        return (await api.get('/admin/finance/accounts', { params })).data;
    },

    async getFinanceMovements(params?: { user_id?: string; type?: string; source?: string; from?: string; to?: string; page?: number }): Promise<FinancePage<FinanceMovement>> {
        return (await api.get('/admin/finance/movements', { params })).data;
    },

    async getFinanceHolds(params?: { page?: number }): Promise<FinancePage<FinanceHold>> {
        return (await api.get('/admin/finance/holds', { params })).data;
    },

    /** `operation_id` identifie la saisie : un double envoi ne crédite qu'une fois. */
    async creditAccount(userId: string, data: { amount: number; reason: string; operation_id: string }): Promise<{ message: string; data: { balance: number } }> {
        return (await api.post(`/admin/finance/accounts/${userId}/credit`, data)).data;
    },

    async getPendingPayouts(params?: { page?: number }): Promise<{ data: Payout[]; meta?: { current_page: number; last_page: number; total: number } }> {
        return (await api.get('/admin/payouts/pending', { params })).data;
    },

    async approvePayout(id: string): Promise<{ message: string }> {
        return (await api.post(`/admin/payouts/${id}/approve`)).data;
    },

    async rejectPayout(id: string, reason: string): Promise<{ message: string }> {
        return (await api.post(`/admin/payouts/${id}/reject`, { reason })).data;
    },

    // Dashboard
    async getStats(): Promise<AdminStats> {
        const response = await api.get('/auth/admin/stats');
        return response.data;
    },

    // User Management
    async getUsers(params?: {
        role?: string;
        status?: string;
        search?: string;
        kyc_status?: string;
        page?: number;
    }): Promise<PaginatedResponse<AdminUser>> {
        const response = await api.get('/auth/admin/users', { params });
        return response.data;
    },

    async getUser(id: string): Promise<{ data: AdminUser }> {
        const response = await api.get(`/auth/admin/users/${id}`);
        return response.data;
    },

    async toggleActive(id: string): Promise<{ message: string; is_active: boolean }> {
        const response = await api.patch(`/auth/admin/users/${id}/toggle-active`);
        return response.data;
    },

    async assignRole(userId: string, role: string): Promise<any> {
        const response = await api.post(`/auth/admin/users/${userId}/roles`, { role });
        return response.data;
    },

    async revokeRole(userId: string, role: string): Promise<any> {
        const response = await api.delete(`/auth/admin/users/${userId}/roles/${role}`);
        return response.data;
    },

    // Technician Approval
    async getPendingTechnicians(page?: number): Promise<PaginatedResponse<AdminUser>> {
        const response = await api.get('/auth/admin/technicians/pending', { params: { page } });
        return response.data;
    },

    async approveTechnician(id: string): Promise<{ message: string; data: AdminUser }> {
        const response = await api.post(`/auth/admin/technicians/${id}/approve`);
        return response.data;
    },

    async rejectTechnician(id: string, reason: string): Promise<{ message: string }> {
        const response = await api.post(`/auth/admin/technicians/${id}/reject`, { reason });
        return response.data;
    },

    // KYC Management
    async getKycDocuments(params?: {
        status?: string;
        type?: string;
        search?: string;
        page?: number;
    }): Promise<PaginatedResponse<KycDocument>> {
        const response = await api.get('/auth/kyc/admin/documents', { params });
        return response.data;
    },

    async validateKyc(id: string, status: 'approved' | 'rejected', rejectionReason?: string): Promise<any> {
        const response = await api.post(`/auth/kyc/${id}/validate`, {
            status,
            rejection_reason: rejectionReason,
        });
        return response.data;
    },

    // Fees & Commissions
    async getFees(): Promise<any> {
        const response = await api.get('/admin/fees');
        return response.data;
    },

    async createFee(data: { name: string; fee_type: string; value: number; applies_to: string }): Promise<any> {
        const response = await api.post('/admin/fees', data);
        return response.data;
    },

    async updateFee(id: string, data: Partial<{ name: string; fee_type: string; value: number; applies_to: string; active: boolean }>): Promise<any> {
        const response = await api.put(`/admin/fees/${id}`, data);
        return response.data;
    },

    async toggleFee(id: string): Promise<any> {
        const response = await api.patch(`/admin/fees/${id}/toggle`);
        return response.data;
    },

    // Requests Management
    async getAllRequests(params?: { status?: string; page?: number }): Promise<any> {
        const response = await api.get('/admin/requests', { params });
        return response.data;
    },

    async assignTechnician(requestId: string, technicianId: string): Promise<any> {
        const response = await api.post(`/admin/requests/${requestId}/assign`, { technician_id: technicianId });
        return response.data;
    },

    // Cartographie
    async getMap(): Promise<any> {
        const response = await api.get('/admin/map');
        return response.data;
    },

    // Conversations Supervision
    async getAllConversations(params?: { page?: number; search?: string }): Promise<any> {
        const response = await api.get('/admin/conversations', { params });
        return response.data;
    },

    async getConversationDetail(id: string): Promise<any> {
        const response = await api.get(`/admin/conversations/${id}`);
        return response.data;
    },

    async searchConversations(query: string): Promise<any> {
        const response = await api.get('/admin/conversations/search', { params: { q: query } });
        return response.data;
    },

    // Analytics
    async getAnalytics(params?: { period?: string }): Promise<any> {
        const response = await api.get('/analytics', { params });
        return response.data;
    },

    async getAnalyticsSummary(): Promise<any> {
        const response = await api.get('/analytics/summary');
        return response.data;
    },

    // Revenus de la plateforme et modèle de prix
    async getRevenue(): Promise<any> {
        const response = await api.get('/admin/revenue');
        return response.data;
    },

    async getMlModels(): Promise<any> {
        const response = await api.get('/admin/ml-models');
        return response.data;
    },

    async trainMlModel(): Promise<any> {
        const response = await api.post('/admin/ml-models/train');
        return response.data;
    },
};

export default adminService;
