import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  useCreateClient,
  useLatestClients,
  useLogin,
  useProducts,
  useReceivables,
  useReservations,
  useServiceOrders
} from './api/hooks';
import { setAuthToken } from './api/client';
import { Layout, SectionContainer } from './components/Layout';
import { FullScreenLogin } from './components/FullScreenLogin';
import { MetricsGrid } from './components/MetricsGrid';
import { OrdersTable } from './components/OrdersTable';
import { InventoryPanel } from './components/InventoryPanel';
import { FinanceTable } from './components/FinanceTable';
import { ClientsSection } from './components/ClientsSection';

const TOKEN_STORAGE_KEY = 'sistema-oficina-token';
const USER_STORAGE_KEY = 'sistema-oficina-user';

interface TokenPayload {
  sub?: string;
  exp?: number;
  [key: string]: unknown;
}

function decodeToken(token: string): TokenPayload | null {
  try {
    const [, payload] = token.split('.');
    if (!payload) return null;
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
    const json = atob(padded);
    return JSON.parse(json) as TokenPayload;
  } catch (error) {
    console.error('Não foi possível decodificar o token', error);
    return null;
  }
}

function readStoredToken(): string {
  const stored = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!stored) return '';
  const payload = decodeToken(stored);
  if (!payload) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    return '';
  }
  if (payload.exp && payload.exp * 1000 <= Date.now()) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    return '';
  }
  if (payload.sub) {
    localStorage.setItem(USER_STORAGE_KEY, payload.sub);
  }
  return stored;
}

export default function App() {
  const [token, setToken] = useState<string>(() => readStoredToken());
  const [userName, setUserName] = useState<string | null>(() => localStorage.getItem(USER_STORAGE_KEY));
  const [sessionMessage, setSessionMessage] = useState<string | null>(null);

  const loginMutation = useLogin();
  const createClientMutation = useCreateClient();

  const handleLogout = useCallback(
    (message?: string) => {
      setAuthToken(undefined);
      setToken('');
      setUserName(null);
      setSessionMessage(message ?? null);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      loginMutation.reset();
      createClientMutation.reset();
    },
    [createClientMutation, loginMutation]
  );

  const isAuthenticated = Boolean(token);

  useEffect(() => {
    if (!token) {
      setAuthToken(undefined);
      return;
    }

    setAuthToken(token);
    const payload = decodeToken(token);
    if (!payload) {
      handleLogout('Sessão inválida. Faça login novamente.');
      return;
    }

    if (payload.sub) {
      setUserName(payload.sub);
      localStorage.setItem(USER_STORAGE_KEY, payload.sub);
    }

    if (payload.exp) {
      const expiresAt = payload.exp * 1000;
      if (expiresAt <= Date.now()) {
        handleLogout('Sessão expirada. Faça login novamente.');
        return;
      }

      const timeout = setTimeout(() => handleLogout('Sessão expirada. Faça login novamente.'), expiresAt - Date.now());
      return () => clearTimeout(timeout);
    }

    return undefined;
  }, [token, handleLogout]);

  useEffect(() => {
    if (loginMutation.isSuccess && loginMutation.data) {
      const newToken = loginMutation.data.token;
      const payload = decodeToken(newToken);
      setToken(newToken);
      localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
      if (payload?.sub) {
        setUserName(payload.sub);
        localStorage.setItem(USER_STORAGE_KEY, payload.sub);
      }
      setSessionMessage(null);
    }
  }, [loginMutation.isSuccess, loginMutation.data]);

  const {
    isSuccess: clientSuccess,
    reset: resetCreateClient,
    status: createClientStatus
  } = createClientMutation;

  useEffect(() => {
    if (!clientSuccess) return undefined;
    const timeout = setTimeout(() => resetCreateClient(), 3000);
    return () => clearTimeout(timeout);
  }, [clientSuccess, resetCreateClient]);

  const { data: clients = [], isLoading: loadingClients, isError: clientsError } = useLatestClients(isAuthenticated);
  const { data: orders = [], isLoading: loadingOrders, isError: ordersError } = useServiceOrders(isAuthenticated);
  const { data: products = [], isLoading: loadingProducts, isError: productsError } = useProducts(isAuthenticated);
  const {
    data: reservations = [],
    isLoading: loadingReservations,
    isError: reservationsError
  } = useReservations(isAuthenticated);
  const {
    data: receivables = [],
    isLoading: loadingReceivables,
    isError: receivablesError
  } = useReceivables(isAuthenticated);

  const metrics = useMemo(() => {
    const openOrders = orders.filter((order) => order.status !== 'done' && order.status !== 'delivered');
    const openReceivables = receivables.filter((entry) => entry.status === 'open');
    const totalReceivables = openReceivables.reduce((acc, entry) => acc + (entry.amount ?? 0), 0);
    const lowStock = products.filter((item) => item.minStock && item.stock < item.minStock);

    return [
      { label: 'Ordens em andamento', value: String(openOrders.length) },
      { label: 'Recebimentos pendentes', value: totalReceivables.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) },
      { label: 'Clientes cadastrados', value: String(clients.length), hint: 'Últimos 10 exibidos abaixo' },
      { label: 'Produtos com baixo estoque', value: String(lowStock.length) }
    ];
  }, [orders, receivables, products, clients.length]);

  const handleNavigate = (anchor: string) => {
    const element = document.getElementById(anchor);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const loginErrorMessage = loginMutation.isError
    ? loginMutation.error instanceof Error
      ? loginMutation.error.message
      : 'Não foi possível autenticar. Confira usuário e senha.'
    : null;

  if (!isAuthenticated) {
    return (
      <FullScreenLogin
        onLogin={(credentials) => loginMutation.mutate(credentials)}
        isLoading={loginMutation.status === 'pending'}
        errorMessage={loginErrorMessage}
        sessionMessage={sessionMessage}
        onClearSessionMessage={() => setSessionMessage(null)}
      />
    );
  }

  return (
    <Layout userName={userName ?? null} onNavigate={handleNavigate} onLogout={() => handleLogout('Sessão encerrada.')}>
      <SectionContainer id="dashboard" title="Resumo geral">
        <MetricsGrid items={metrics} />
      </SectionContainer>

      <SectionContainer id="orders" title="Ordens de Serviço">
        <OrdersTable data={orders} isLoading={loadingOrders && isAuthenticated} isError={ordersError} />
      </SectionContainer>

      <SectionContainer id="inventory" title="Estoque e Reservas">
        <InventoryPanel
          products={products}
          reservations={reservations}
          isLoadingProducts={loadingProducts && isAuthenticated}
          isLoadingReservations={loadingReservations && isAuthenticated}
          isErrorProducts={productsError}
          isErrorReservations={reservationsError}
        />
      </SectionContainer>

      <SectionContainer id="finance" title="Financeiro — Contas a Receber">
        <FinanceTable
          data={receivables}
          isLoading={loadingReceivables && isAuthenticated}
          isError={receivablesError}
        />
      </SectionContainer>

      <SectionContainer id="clients" title="Clientes">
        <ClientsSection
          clients={clients}
          isLoading={loadingClients && isAuthenticated}
          isError={clientsError}
          onCreateClient={(payload) => createClientMutation.mutate(payload)}
          createStatus={{
            isLoading: createClientStatus === 'pending',
            successMessage: createClientStatus === 'success' ? 'Cliente cadastrado com sucesso!' : undefined,
            errorMessage: createClientStatus === 'error' ? 'Não foi possível cadastrar o cliente.' : undefined
          }}
        />
      </SectionContainer>
    </Layout>
  );
}
