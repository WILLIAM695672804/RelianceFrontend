import api from './api';

export interface Agency {
  id: string;
  name: string;
  description: string | null;
  address: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  /** Une agence n'est présentée aux clients qu'une fois validée par l'administrateur. */
  validated_at?: string | null;
}

/** Vue de l'agence : invité par son contact, le technicien n'est pas nommé avant d'avoir accepté. */
export interface SentInvitation {
  id: string;
  contact: string | null;
  technician: { id: string; name: string; avatar_url: string | null; verified: boolean } | null;
  role: string;
  status: 'pending' | 'declined' | 'expired' | string;
  expires_at: string;
}

export interface ReceivedInvitation {
  id: string;
  role: string;
  expires_at: string;
  agency: Pick<Agency, 'id' | 'name' | 'description' | 'address'>;
}

export interface TechnicianMatch {
  id: string;
  name: string;
  skills: { name: string }[];
  location: { city: string | null };
}

export interface AgencyMember {
  id: string;
  user_id: string;
  role: 'admin' | 'member' | string;
  joined_at: string;
  user: { id: string; name: string; avatar_url: string | null; verified: boolean } | null;
}

/** Le serveur attend `email` et `phone`, et rend `contact_email` et `contact_phone`. */
export interface AgencyForm {
  name: string;
  description: string;
  address: string;
  phone: string;
  email: string;
}

export const agencyService = {
  createAgency: async (data: AgencyForm): Promise<Agency> => (await api.post('/agencies', data)).data.data,
  updateAgency: async (id: string, data: AgencyForm): Promise<Agency> => (await api.put(`/agencies/${id}`, data)).data.data,
  getMembers: async (agencyId: string): Promise<AgencyMember[]> => (await api.get(`/agencies/${agencyId}/members`)).data.data,
  searchTechnicians: async (search: string): Promise<TechnicianMatch[]> =>
    (await api.get('/technicians', { params: { search } })).data.data,
  /** L'adhésion n'est effective qu'après l'acceptation du technicien. */
  invite: async (agencyId: string, target: { user_id: string } | { contact: string }): Promise<string> =>
    (await api.post(`/agencies/${agencyId}/invitations`, target)).data.message,
  getInvitations: async (agencyId: string): Promise<SentInvitation[]> => (await api.get(`/agencies/${agencyId}/invitations`)).data.data,
  cancelInvitation: (agencyId: string, id: string) => api.delete(`/agencies/${agencyId}/invitations/${id}`),
  getMyInvitations: async (): Promise<ReceivedInvitation[]> => (await api.get('/agency-invitations')).data.data,
  accept: async (id: string): Promise<string> => (await api.post(`/agency-invitations/${id}/accept`)).data.message,
  decline: async (id: string): Promise<string> => (await api.post(`/agency-invitations/${id}/decline`)).data.message,
  leave: async (): Promise<string> => (await api.post('/my-agency/leave')).data.message,
  removeMember: (agencyId: string, userId: string) =>
    api.delete(`/agencies/${agencyId}/members/${userId}`),
  /** `null` : le compte n'a pas encore d'agence. */
  getMyAgency: async (): Promise<Agency | null> => (await api.get('/my-agency')).data.data ?? null,
};

export interface AdminAgency extends Agency {
  members_count: number;
  created_at: string;
}

export const adminAgencyService = {
  list: async (page: number): Promise<{ data: AdminAgency[]; last_page: number; total: number }> =>
    (await api.get('/agencies', { params: { page } })).data,
  setValidated: (id: string, validated: boolean) => api.put(`/admin/agencies/${id}/validation`, { validated }),
};

export const agencyError = (e: any, fallback: string): string => {
  const data = e?.response?.data;
  return (data?.errors ? (Object.values(data.errors).flat()[0] as string) : undefined) || data?.message || fallback;
};
