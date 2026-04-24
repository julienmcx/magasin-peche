import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Injecte le JWT dans chaque requête si présent dans localStorage
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Gère les erreurs d'auth globalement
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expiré ou invalide : on vire les infos locales
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // On ne force pas le refresh ici, le composant gérera
    }
    return Promise.reject(error);
  }
);

export default apiClient;