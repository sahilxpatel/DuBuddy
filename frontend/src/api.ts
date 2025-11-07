import axios from 'axios';

export const api = axios.create({
  // requests proxy to backend via Vite proxy in dev
});

export function setToken(token?: string) {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
}
