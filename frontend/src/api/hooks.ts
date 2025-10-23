import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, createClient, login } from './client';
import type {
  AccountReceivable,
  Client,
  Product,
  Reservation,
  ServiceOrder
} from '../types';

const latestClients = async (): Promise<Client[]> => {
  const { data } = await api.get<Client[]>('/workshop/api/clients');
  return data;
};

const serviceOrders = async (): Promise<ServiceOrder[]> => {
  const { data } = await api.get<ServiceOrder[]>('/workshop/api/service-orders');
  return data;
};

const products = async (): Promise<Product[]> => {
  const { data } = await api.get<Product[]>('/inventory/api/products');
  return data;
};

const reservations = async (): Promise<Reservation[]> => {
  const { data } = await api.get<Reservation[]>('/inventory/api/reservations');
  return data;
};

const receivables = async (): Promise<AccountReceivable[]> => {
  const { data } = await api.get<AccountReceivable[]>('/financeiro/api/receivables');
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

export const useProducts = (enabled: boolean) =>
  useQuery({
    queryKey: ['products'],
    queryFn: products,
    enabled
  });

export const useReservations = (enabled: boolean) =>
  useQuery({
    queryKey: ['reservations'],
    queryFn: reservations,
    enabled
  });

export const useReceivables = (enabled: boolean) =>
  useQuery({
    queryKey: ['receivables'],
    queryFn: receivables,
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
