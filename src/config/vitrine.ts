/**
 * Informations publiques de Reliance affichées sur la vitrine.
 * Un champ laissé vide n'est pas affiché : aucune coordonnée fictive n'est publiée.
 */
export interface MembreEquipe { nom: string; fonction: string; photo: string }

export const VITRINE = {
  adresse: 'Yaoundé, Cameroun',
  email: '',
  telephone: '',
  /** Adresse de téléchargement de l'application (Play Store, App Store ou fichier APK). */
  application: '',
  reseaux: { facebook: '', x: '', linkedin: '' },
  /** Exemple : { nom: 'Prénom Nom', fonction: 'Fonction', photo: '/images/equipe/portrait.webp' } */
  equipe: [] as MembreEquipe[],
};
