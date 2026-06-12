import axios from 'axios';

// Instance Axios connectée au backend Django
const API = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ==============================
// INTERCEPTEUR DE REQUÊTES
// ==============================
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ==============================
// INTERCEPTEUR DE RÉPONSES
// ==============================
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');

        if (!refreshToken) {
          localStorage.clear();
          window.location.href = '/connexion';
          return Promise.reject(error);
        }

        const response = await axios.post(
          'http://127.0.0.1:8000/api/auth/token/refresh/',
          { refresh: refreshToken }
        );

        const newAccessToken = response.data.access;
        localStorage.setItem('access_token', newAccessToken);
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return API(originalRequest);

      } catch (refreshError) {
        localStorage.clear();
        window.location.href = '/connexion';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// ==============================
// SERVICES AUTHENTIFICATION
// ==============================
export const authService = {

  connexion: (credentials) =>
    API.post('auth/connexion/', credentials),

  inscription: (userData) =>
    API.post('auth/inscription/', userData),

  deconnexion: (refreshToken) =>
    API.post('auth/deconnexion/', { refresh_token: refreshToken }),

  profil: () =>
    API.get('auth/profil/'),

  rafraichirToken: (refresh) =>
    API.post('auth/token/refresh/', { refresh }),
};

// ==============================
// SERVICES ÉPREUVES
// ==============================
export const epreuvesService = {

  // Liste des épreuves avec filtres optionnels
  getEpreuves: (filtres = {}) =>
    API.get('epreuves/', { params: filtres }),

  // Détail d'une épreuve
  getEpreuve: (id) =>
    API.get(`epreuves/${id}/`),

  // Déposer une épreuve (FormData pour le PDF)
  deposerEpreuve: (data) =>
    API.post('epreuves/deposer/', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // Épreuves en attente de validation
  getEpreuvesEnAttente: () =>
    API.get('epreuves/en-attente/'),

  // Valider ou rejeter une épreuve
  validerEpreuve: (id, data) =>
    API.put(`epreuves/${id}/valider/`, data),

  // Épreuves nationales (public)
  getEpreuvesNationales: () =>
    API.get('epreuves/nationales/'),

  // Publier une épreuve nationale (superadmin)
  publierEpreuveNationale: (data) =>
    API.post('epreuves/nationale/', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // Télécharger une épreuve PDF
  telechargerEpreuve: (id) =>
    API.get(`epreuves/${id}/telecharger/`, {
      responseType: 'blob',
    }),

  // Consulter un corrigé
  getCorrige: (epreuveId) =>
    API.get(`epreuves/${epreuveId}/corrige/`),

  // Déposer un corrigé (FormData pour le PDF)
  deposerCorrige: (epreuveId, data) =>
    API.post(`epreuves/${epreuveId}/corrige/`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // Télécharger un corrigé PDF
  telechargerCorrige: (epreuveId) =>
    API.get(`epreuves/${epreuveId}/corrige/telecharger/`, {
      responseType: 'blob',
    }),

  // Apprécier une épreuve
  apprecierEpreuve: (epreuveId, data) =>
    API.post(`epreuves/${epreuveId}/appreciation/`, data),

  // Matières
  getMatieres: () =>
    API.get('epreuves/matieres/'),

  creerMatiere: (data) =>
    API.post('epreuves/matieres/', data),

  // Assigner matière à professeur
  assignerMatiere: (data) =>
    API.post('epreuves/professeur-matiere/', data),
};

// ==============================
// SERVICES SUIVI
// ==============================
export const suiviService = {

  // Notes
  getNotes: (filtres = {}) =>
    API.get('suivi/notes/', { params: filtres }),

  ajouterNote: (data) =>
    API.post('suivi/notes/', data),

  modifierNote: (id, data) =>
    API.put(`suivi/notes/${id}/`, data),

  supprimerNote: (id) =>
    API.delete(`suivi/notes/${id}/`),

  // Moyennes
  getMoyennes: (filtres = {}) =>
    API.get('suivi/moyennes/', { params: filtres }),

  // Observations
  getObservations: (filtres = {}) =>
    API.get('suivi/observations/', { params: filtres }),

  ajouterObservation: (data) =>
    API.post('suivi/observations/', data),

  // Emploi du temps
  getEmploiDuTemps: () =>
    API.get('suivi/emploi-du-temps/'),

  creerCreneau: (data) =>
    API.post('suivi/emploi-du-temps/', data),

  modifierCreneau: (id, data) =>
    API.put(`suivi/emploi-du-temps/${id}/`, data),

  supprimerCreneau: (id) =>
    API.delete(`suivi/emploi-du-temps/${id}/`),

  // Notifications
  getNotifications: () =>
    API.get('suivi/notifications/'),

  marquerLue: (id) =>
    API.put(`suivi/notifications/${id}/lue/`),
};

// ==============================
// SERVICES ADMINISTRATION
// ==============================
export const administrationService = {

  // Etablissements (superadmin)
  getEtablissements: () =>
    API.get('administration/etablissements/'),

  creerEtablissement: (data) =>
    API.post('administration/etablissements/', data),

  modifierEtablissement: (id, data) =>
    API.put(`administration/etablissements/${id}/`, data),

  desactiverEtablissement: (id) =>
    API.delete(`administration/etablissements/${id}/`),

  // Classes
  getClasses: () =>
    API.get('administration/classes/'),

  creerClasse: (data) =>
    API.post('administration/classes/', data),

  modifierClasse: (id, data) =>
    API.put(`administration/classes/${id}/`, data),

  supprimerClasse: (id) =>
    API.delete(`administration/classes/${id}/`),

  // Élèves
  getEleves: () =>
    API.get('administration/eleves/'),

  getEleve: (id) =>
    API.get(`administration/eleves/${id}/`),

  modifierEleve: (id, data) =>
    API.put(`administration/eleves/${id}/`, data),

  supprimerEleve: (id) =>
    API.delete(`administration/eleves/${id}/`),

  // Professeurs
  getProfesseurs: () =>
    API.get('administration/professeurs/'),

  getProfesseur: (id) =>
    API.get(`administration/professeurs/${id}/`),

  modifierProfesseur: (id, data) =>
    API.put(`administration/professeurs/${id}/`, data),

  supprimerProfesseur: (id) =>
    API.delete(`administration/professeurs/${id}/`),

  // Liaison parent-enfant
  getLiaisons: () =>
    API.get('administration/parent-eleve/'),

  lierParentEnfant: (data) =>
    API.post('administration/parent-eleve/', data),

  supprimerLiaison: (data) =>
    API.delete('administration/parent-eleve/', { data }),

  // Codes d'accès
  getCodes: (filtres = {}) =>
    API.get('administration/codes/', { params: filtres }),

  genererCodes: (data) =>
    API.post('administration/codes/generer/', data),

  // Statistiques
  getStatistiques: () =>
    API.get('administration/statistiques/'),

  getStatistiquesGlobales: () =>
    API.get('administration/statistiques/globales/'),
};

export default API;