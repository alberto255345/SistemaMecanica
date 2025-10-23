import axios from 'axios';

import type {
  AuthResponse,
  CreateCheckinPayload,
  CreateClientPayload,
  CreateProductPayload,
  CreateQuotePayload,
  CreateSupplierPayload,
  CreateVehiclePayload,
  InventoryMovement,
  RecordInventoryMovementPayload,
  UpdateCheckinPayload,
  UpdateClientPayload,
  UpdateVehiclePayload,
  UpdateSupplierPayload
} from '../types';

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

export const apiClient = api;

export async function login(username: string, password: string) {
  const { data } = await api.post<AuthResponse>('/auth/login', { username, password });
  return data;
}

export async function createClient(payload: CreateClientPayload) {
  const { data } = await api.post('/workshop/api/clients', payload);
  return data;
}

export async function updateClient(id: number, payload: UpdateClientPayload) {
  const { data } = await api.patch(`/workshop/api/clients/${id}`, payload);
  return data;
}

export async function getClientHistory(id: number) {
  const { data } = await api.get(`/workshop/api/clients/${id}/history`);
  return data;
}

export async function createVehicle(payload: CreateVehiclePayload) {
  const { data } = await api.post('/workshop/api/vehicles', payload);
  return data;
}

export async function createProduct(payload: CreateProductPayload) {
  const { data } = await api.post('/inventory/api/products', payload);
  return data;
}

export async function updateVehicle(id: number, payload: UpdateVehiclePayload) {
  const { data } = await api.patch(`/workshop/api/vehicles/${id}`, payload);
  return data;
}

export async function getVehicleHistory(id: number) {
  const { data } = await api.get(`/workshop/api/vehicles/${id}/history`);
  return data;
}

export async function createSupplier(payload: CreateSupplierPayload) {
  const { data } = await api.post('/workshop/api/suppliers', payload);
  return data;
}

export async function updateSupplier(id: number, payload: UpdateSupplierPayload) {
  const { data } = await api.patch(`/workshop/api/suppliers/${id}`, payload);
  return data;
}

export async function getSupplierHistory(id: number) {
  const { data } = await api.get(`/workshop/api/suppliers/${id}/history`);
  return data;
}

export async function createCheckin(payload: CreateCheckinPayload) {
  const { data } = await api.post('/workshop/api/checkins', payload);
  return data;
}

export async function updateCheckin(id: number, payload: UpdateCheckinPayload) {
  const { data } = await api.patch(`/workshop/api/checkins/${id}`, payload);
  return data;
}

export async function getCheckinHistory(id: number) {
  const { data } = await api.get(`/workshop/api/checkins/${id}/history`);
  return data;
}

export async function createQuote(payload: CreateQuotePayload) {
  const { data } = await api.post('/workshop/api/quotes', payload);
  return data;
}

export async function uploadCheckinPhoto(id: number, file: File, label?: string) {
  const formData = new FormData();
  formData.append('photo', file);
  if (label) {
    formData.append('label', label);
  }

  const { data } = await api.post(`/workshop/api/checkins/${id}/photos`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });

  return data;
}

export async function updateQuoteStatus(id: number, status: string) {
  const { data } = await api.patch(`/workshop/api/quotes/${id}/status`, { status });
  return data;
}

export async function convertQuoteToServiceOrder(id: number, overrides: Record<string, unknown> = {}) {
  const { data } = await api.post(`/workshop/api/quotes/${id}/convert`, overrides);
  return data;
}

export async function getInventoryMovements(limit = 40) {
  const { data } = await api.get<InventoryMovement[]>('/inventory/api/movements', {
    params: { limit }
  });
  return data;
}

export async function recordInventoryMovement(payload: RecordInventoryMovementPayload) {
  const { productId, ...body } = payload;
  const { data } = await api.post(`/inventory/api/products/${productId}/movements`, body);
  return data;
}
