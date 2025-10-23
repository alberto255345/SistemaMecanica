import axios from 'axios';

import type { AuthResponse, CreateClientPayload } from '../types';

const configuredBase = import.meta.env.VITE_API_URL?.trim();
const baseURL = configuredBase && configuredBase.length > 0 ? configuredBase.replace(/\/$/, '') : '/api';

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json'
  }
});

export function setAuthToken(token?: string) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

export async function login(username: string, password: string) {
  const { data } = await api.post<AuthResponse>('/auth/login', { username, password });
  return data;
}

export async function createClient(payload: CreateClientPayload) {
  const { data } = await api.post('/workshop/api/clients', payload);
  return data;
}
