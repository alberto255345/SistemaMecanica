import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  api,
  convertQuoteToServiceOrder,
  createCheckin,
  createClient,
  createQuote,
  createProduct,
  createSupplier,
  createVehicle,
  login,
  updateClient,
  updateVehicle,
  updateSupplier,
  updateQuoteStatus,
  uploadCheckinPhoto,
  updateCheckin,
  getCheckinHistory,
  getClientHistory,
  getVehicleHistory,
  getSupplierHistory,
  getInventoryMovements,
  recordInventoryMovement
} from './client';
import type {
  AccountReceivable,
  Client,
  ClientHistoryEntry,
  Checkin,
  CheckinHistoryEntry,
  CheckinPhoto,
  CreateCheckinPayload,
  CreateProductPayload,
  InventoryMovement,
  Product,
  Quote,
  RecordInventoryMovementPayload,
  Reservation,
  ServiceOrder,
  Supplier,
  SupplierHistoryEntry,
  UpdateClientPayload,
  UpdateVehiclePayload,
  UpdateSupplierPayload,
  UpdateCheckinPayload,
  Vehicle,
  VehicleHistoryEntry
} from '../types';

const latestClients = async (): Promise<Client[]> => {
  const { data } = await api.get<Client[]>('/workshop/api/clients');
  return data;
};

const serviceOrders = async (): Promise<ServiceOrder[]> => {
  const { data } = await api.get<ServiceOrder[]>('/workshop/api/service-orders');
  return data;
};

const vehicles = async (): Promise<Vehicle[]> => {
  const { data } = await api.get<Vehicle[]>('/workshop/api/vehicles');
  return data;
};

const suppliers = async (): Promise<Supplier[]> => {
  const { data } = await api.get<Supplier[]>('/workshop/api/suppliers');
  return data;
};

const products = async (): Promise<Product[]> => {
  const { data } = await api.get<Product[]>('/inventory/api/products');
  return data;
};

const reservations = async (): Promise<Reservation[]> => {
  const { data } = await api.get<Reservation[]>('/inventory/api/reservations', {
    params: { status: 'all', limit: 50 }
  });
  return data;
};

const inventoryMovements = async (): Promise<InventoryMovement[]> => {
  return getInventoryMovements(40);
};

const receivables = async (): Promise<AccountReceivable[]> => {
  const { data } = await api.get<AccountReceivable[]>('/financeiro/api/receivables');
  return data;
};

const checkins = async (): Promise<Checkin[]> => {
  const { data } = await api.get<Checkin[]>('/workshop/api/checkins');
  return data;
};

const quotes = async (): Promise<Quote[]> => {
  const { data } = await api.get<Quote[]>('/workshop/api/quotes');
  return data;
};

export const useLatestClients = (enabled: boolean) =>
  useQuery({
    queryKey: ['clients'],
    queryFn: latestClients,
    enabled
  });

export const useServiceOrders = (enabled: boolean) =>
  useQuery({
    queryKey: ['service-orders'],
    queryFn: serviceOrders,
    enabled
  });

export const useVehicles = (enabled: boolean) =>
  useQuery({
    queryKey: ['vehicles'],
    queryFn: vehicles,
    enabled
  });

export const useSuppliers = (enabled: boolean) =>
  useQuery({
    queryKey: ['suppliers'],
    queryFn: suppliers,
    enabled
  });

export const useProducts = (enabled: boolean) =>
  useQuery({
    queryKey: ['products'],
    queryFn: products,
    enabled
  });

export const useCreateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation<Product, Error, CreateProductPayload>({
    mutationKey: ['products', 'create'],
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['inventory-movements'] });
    }
  });
};

export const useReservations = (enabled: boolean) =>
  useQuery({
    queryKey: ['reservations'],
    queryFn: reservations,
    enabled
  });

export const useInventoryMovements = (enabled: boolean) =>
  useQuery({
    queryKey: ['inventory-movements'],
    queryFn: inventoryMovements,
    enabled
  });

export const useRecordInventoryMovement = () => {
  const queryClient = useQueryClient();

  return useMutation<InventoryMovement, Error, RecordInventoryMovementPayload>({
    mutationKey: ['inventory-movements', 'record'],
    mutationFn: recordInventoryMovement,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-movements'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
    }
  });
};

export const useReceivables = (enabled: boolean) =>
  useQuery({
    queryKey: ['receivables'],
    queryFn: receivables,
    enabled
  });

export const useCheckins = (enabled: boolean) =>
  useQuery({
    queryKey: ['checkins'],
    queryFn: checkins,
    enabled
  });

export const useQuotes = (enabled: boolean) =>
  useQuery({
    queryKey: ['quotes'],
    queryFn: quotes,
    enabled
  });

export const useLogin = () =>
  useMutation({
    mutationKey: ['auth', 'login'],
    mutationFn: ({ username, password }: { username: string; password: string }) =>
      login(username, password)
  });

export const useCreateClient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['clients', 'create'],
    mutationFn: createClient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    }
  });
};

export const useUpdateClient = () => {
  const queryClient = useQueryClient();

  return useMutation<Client, Error, { id: number; payload: UpdateClientPayload }>({
    mutationKey: ['clients', 'update'],
    mutationFn: ({ id, payload }) => updateClient(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    }
  });
};

export const useClientHistory = (id?: number, enabled = false) =>
  useQuery<ClientHistoryEntry[]>({
    queryKey: ['clients', id, 'history'],
    queryFn: () => getClientHistory(id!),
    enabled: enabled && !!id
  });

export const useCreateVehicle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['vehicles', 'create'],
    mutationFn: createVehicle,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
    }
  });
};

export const useUpdateVehicle = () => {
  const queryClient = useQueryClient();

  return useMutation<Vehicle, Error, { id: number; payload: UpdateVehiclePayload }>({
    mutationKey: ['vehicles', 'update'],
    mutationFn: ({ id, payload }) => updateVehicle(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
    }
  });
};

export const useVehicleHistory = (id?: number, enabled = false) =>
  useQuery<VehicleHistoryEntry[]>({
    queryKey: ['vehicles', id, 'history'],
    queryFn: () => getVehicleHistory(id!),
    enabled: enabled && !!id
  });

export const useCreateSupplier = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['suppliers', 'create'],
    mutationFn: createSupplier,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
    }
  });
};

export const useUpdateSupplier = () => {
  const queryClient = useQueryClient();

  return useMutation<Supplier, Error, { id: number; payload: UpdateSupplierPayload }>({
    mutationKey: ['suppliers', 'update'],
    mutationFn: ({ id, payload }) => updateSupplier(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
    }
  });
};

export const useSupplierHistory = (id?: number, enabled = false) =>
  useQuery<SupplierHistoryEntry[]>({
    queryKey: ['suppliers', id, 'history'],
    queryFn: () => getSupplierHistory(id!),
    enabled: enabled && !!id
  });

export const useCreateCheckin = () => {
  const queryClient = useQueryClient();

  return useMutation<Checkin, Error, CreateCheckinPayload>({
    mutationKey: ['checkins', 'create'],
    mutationFn: createCheckin,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checkins'] });
    }
  });
};

export const useUpdateCheckin = () => {
  const queryClient = useQueryClient();

  return useMutation<Checkin, Error, { id: number; payload: UpdateCheckinPayload }>({
    mutationKey: ['checkins', 'update'],
    mutationFn: ({ id, payload }) => updateCheckin(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checkins'] });
    }
  });
};

export const useCreateQuote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['quotes', 'create'],
    mutationFn: createQuote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
      queryClient.invalidateQueries({ queryKey: ['service-orders'] });
    }
  });
};

export const useCheckinHistory = (id?: number, enabled = false) =>
  useQuery<CheckinHistoryEntry[]>({
    queryKey: ['checkins', id, 'history'],
    queryFn: () => getCheckinHistory(id!),
    enabled: enabled && !!id
  });

export const useUploadCheckinPhoto = () => {
  const queryClient = useQueryClient();

  return useMutation<CheckinPhoto, Error, { id: number; file: File; label?: string }>({
    mutationKey: ['checkins', 'upload-photo'],
    mutationFn: ({ id, file, label }: { id: number; file: File; label?: string }) =>
      uploadCheckinPhoto(id, file, label),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checkins'] });
    }
  });
};

export const useQuoteStatusMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['quotes', 'status'],
    mutationFn: ({ id, status }: { id: number; status: string }) => updateQuoteStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
    }
  });
};

export const useQuoteConversion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['quotes', 'convert'],
    mutationFn: ({ id, overrides }: { id: number; overrides?: Record<string, unknown> }) =>
      convertQuoteToServiceOrder(id, overrides ?? {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
      queryClient.invalidateQueries({ queryKey: ['service-orders'] });
    }
  });
};
