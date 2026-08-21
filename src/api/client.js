import axios from 'axios';

// everything goes through the api gateway on 9999
export const API_BASE_URL = 'http://localhost:9999';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// runs before every request and slaps the token on if we have one
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('its_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;
