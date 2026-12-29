import axios from 'axios';

/** Motif d'un changement de statut refusé (devis non accepté ou montant non bloqué, par exemple). */
export function jobStatusError(error: unknown): string {
    const message = axios.isAxiosError(error) ? error.response?.data?.message : null;
    return message || "Le statut n'a pas pu être mis à jour. Veuillez réessayer.";
}
