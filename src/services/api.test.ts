import axios, { AxiosError } from 'axios';
import type { AxiosAdapter } from 'axios';
import { describe, expect, it, vi } from 'vitest';
import api from './api';

describe('client API (session Sanctum SPA)', () => {
    it("envoie le cookie de session et l'en-tête XSRF entre origines (sinon 419 à la connexion)", () => {
        expect(api.defaults.withCredentials).toBe(true);
        expect(api.defaults.withXSRFToken).toBe(true);
    });

    it("cible l'API versionnée", () => {
        expect(api.defaults.baseURL).toMatch(/\/api\/v1$/);
    });

    const reponses = (...statuts: number[]) => {
        const appels: string[] = [];
        vi.spyOn(axios, 'get').mockImplementation(async (url) => { appels.push(String(url).split('/').pop()!); return {}; });
        const adapter: AxiosAdapter = async (config) => {
            const status = statuts.shift()!;
            appels.push(`${status} ${config.data}`);
            const reponse = { status, data: {}, statusText: '', headers: {}, config };
            if (status >= 400) throw new AxiosError('refus', undefined, config, null, reponse);
            return reponse;
        };
        return { appels, adapter };
    };

    it('renouvelle un jeton CSRF périmé et rejoue la requête à l’identique', async () => {
        const { appels, adapter } = reponses(419, 200);
        await expect(api.post('/contact', { a: 1 }, { adapter })).resolves.toMatchObject({ status: 200 });
        expect(appels.slice(-3)).toEqual(['419 {"a":1}', 'csrf-cookie', '200 {"a":1}']);
    });

    it('ne rejoue qu’une seule fois', async () => {
        const { appels, adapter } = reponses(419, 419, 200);
        await expect(api.post('/contact', {}, { adapter })).rejects.toMatchObject({ response: { status: 419 } });
        expect(appels.filter((a) => a.startsWith('419'))).toHaveLength(2);
    });
});
