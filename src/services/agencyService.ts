import api from './api';

export interface Agency {
  id: string;
  name: string;
  description: string | null;
  address: string | null;
  contact_email: string | null;
  contact_phone: string | null;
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
  addMember: (agencyId: string, userId: string, role = 'member') =>
    api.post(`/agencies/${agencyId}/members`, { user_id: userId, role }),
  removeMember: (agencyId: string, userId: string) =>
    api.delete(`/agencies/${agencyId}/members/${userId}`),
  /** `null` : le compte n'a pas encore d'agence. */
  getMyAgency: async (): Promise<Agency | null> => (await api.get('/my-agency')).data.data ?? null,
};

export const agencyError = (e: any, fallback: string): string => {
  const data = e?.response?.data;
  return (data?.errors ? (Object.values(data.errors).flat()[0] as string) : undefined) || data?.message || fallback;
};
