import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  useCreateCheckin,
  useCreateClient,
  useCreateQuote,
  useCreateSupplier,
  useCreateVehicle,
  useLatestClients,
  useLogin,
  useProducts,
  useQuotes,
  useReceivables,
  useReservations,
  useServiceOrders,
  useSuppliers,
  useVehicles,
  useCheckins,
  useQuoteConversion,
  useQuoteStatusMutation
} from './api/hooks';
import { setAuthToken } from './api/client';
import { Layout, SectionContainer } from './components/Layout';
import { FullScreenLogin } from './components/FullScreenLogin';
import { MetricsGrid } from './components/MetricsGrid';
import { OrdersTable } from './components/OrdersTable';
import { InventoryPanel } from './components/InventoryPanel';
import { FinanceTable } from './components/FinanceTable';
import { ClientsSection } from './components/ClientsSection';
import { VehiclesSection } from './components/VehiclesSection';
import { SuppliersSection } from './components/SuppliersSection';
import { CheckinSection } from './components/CheckinSection';
import { QuotesSection } from './components/QuotesSection';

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
  const createVehicleMutation = useCreateVehicle();
  const createSupplierMutation = useCreateSupplier();
  const createCheckinMutation = useCreateCheckin();
  const createQuoteMutation = useCreateQuote();
  const quoteStatusMutation = useQuoteStatusMutation();
  const quoteConversionMutation = useQuoteConversion();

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
      createVehicleMutation.reset();
      createSupplierMutation.reset();
      createCheckinMutation.reset();
      createQuoteMutation.reset();
      quoteStatusMutation.reset();
      quoteConversionMutation.reset();
    },
    [
      createCheckinMutation,
      createClientMutation,
      createQuoteMutation,
      createSupplierMutation,
      createVehicleMutation,
      loginMutation,
      quoteConversionMutation,
      quoteStatusMutation
    ]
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

  const {
    isSuccess: vehicleSuccess,
    reset: resetCreateVehicle,
    status: createVehicleStatus
  } = createVehicleMutation;

  const {
    isSuccess: supplierSuccess,
    reset: resetCreateSupplier,
    status: createSupplierStatus
  } = createSupplierMutation;

  const {
    isSuccess: checkinSuccess,
    reset: resetCreateCheckin,
    status: createCheckinStatus
  } = createCheckinMutation;

  const {
    isSuccess: quoteSuccess,
    reset: resetCreateQuote,
    status: createQuoteStatus
  } = createQuoteMutation;

  useEffect(() => {
    if (!clientSuccess) return undefined;
    const timeout = setTimeout(() => resetCreateClient(), 3000);
    return () => clearTimeout(timeout);
  }, [clientSuccess, resetCreateClient]);

  useEffect(() => {
    if (!vehicleSuccess) return undefined;
    const timeout = setTimeout(() => resetCreateVehicle(), 3000);
    return () => clearTimeout(timeout);
  }, [vehicleSuccess, resetCreateVehicle]);

  useEffect(() => {
    if (!supplierSuccess) return undefined;
    const timeout = setTimeout(() => resetCreateSupplier(), 3000);
    return () => clearTimeout(timeout);
  }, [supplierSuccess, resetCreateSupplier]);

  useEffect(() => {
    if (!checkinSuccess) return undefined;
    const timeout = setTimeout(() => resetCreateCheckin(), 3000);
    return () => clearTimeout(timeout);
  }, [checkinSuccess, resetCreateCheckin]);

  useEffect(() => {
    if (!quoteSuccess) return undefined;
    const timeout = setTimeout(() => resetCreateQuote(), 3000);
    return () => clearTimeout(timeout);
  }, [quoteSuccess, resetCreateQuote]);

  const {
    data: clientsData = [],
    isLoading: loadingClients,
    isError: clientsError
  } = useLatestClients(isAuthenticated);
  const {
    data: serviceOrdersData = [],
    isLoading: loadingOrders,
    isError: ordersError
  } = useServiceOrders(isAuthenticated);
  const {
    data: productsData = [],
    isLoading: loadingProducts,
    isError: productsError
  } = useProducts(isAuthenticated);
  const {
    data: reservationsData = [],
    isLoading: loadingReservations,
    isError: reservationsError
  } = useReservations(isAuthenticated);
  const {
    data: receivablesData = [],
    isLoading: loadingReceivables,
    isError: receivablesError
  } = useReceivables(isAuthenticated);
  const {
    data: vehiclesData = [],
    isLoading: loadingVehicles,
    isError: vehiclesError
  } = useVehicles(isAuthenticated);
  const {
    data: suppliersData = [],
    isLoading: loadingSuppliers,
    isError: suppliersError
  } = useSuppliers(isAuthenticated);
  const {
    data: checkinsData = [],
    isLoading: loadingCheckins,
    isError: checkinsError
  } = useCheckins(isAuthenticated);
  const {
    data: quotesData = [],
    isLoading: loadingQuotes,
    isError: quotesError
  } = useQuotes(isAuthenticated);

  const metrics = useMemo(() => {
    const openOrders = serviceOrdersData.filter((order) => !['done', 'delivered'].includes(order.status));
    const openReceivables = receivablesData.filter((entry) => entry.status === 'open');
    const totalReceivables = openReceivables.reduce((acc, entry) => acc + (entry.amount ?? 0), 0);
    const lowStock = productsData.filter((item) => item.minStock && item.stock < item.minStock);

    return [
      { label: 'Ordens em andamento', value: String(openOrders.length) },
      { label: 'Recebimentos pendentes', value: totalReceivables.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) },
      { label: 'Clientes cadastrados', value: String(clientsData.length), hint: 'Últimos registros exibidos abaixo' },
      { label: 'Produtos com baixo estoque', value: String(lowStock.length) }
    ];
  }, [serviceOrdersData, receivablesData, productsData, clientsData.length]);

  const resolveErrorMessage = (error: unknown, fallback: string) =>
    error instanceof Error ? error.message : fallback;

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

      <SectionContainer id="master-data" title="Cadastros">
        <div className="master-data-grid">
          <div className="master-data-grid-two">
            <ClientsSection
              clients={clientsData}
              isLoading={loadingClients && isAuthenticated}
              isError={clientsError}
              onCreateClient={(payload) => createClientMutation.mutate(payload)}
              createStatus={{
                isLoading: createClientStatus === 'pending',
            successMessage: createClientStatus === 'success' ? 'Cliente cadastrado com sucesso!' : undefined,
            errorMessage:
              createClientStatus === 'error'
                ? resolveErrorMessage(createClientMutation.error, 'Não foi possível cadastrar o cliente.')
                : undefined
          }}
        />

        <VehiclesSection
          clients={clientsData}
          vehicles={vehiclesData}
          isLoading={loadingVehicles && isAuthenticated}
          isError={vehiclesError}
          onCreateVehicle={(payload) => createVehicleMutation.mutate(payload)}
          createStatus={{
            isLoading: createVehicleStatus === 'pending',
            successMessage: createVehicleStatus === 'success' ? 'Veículo cadastrado com sucesso!' : undefined,
            errorMessage:
              createVehicleStatus === 'error'
                ? resolveErrorMessage(createVehicleMutation.error, 'Não foi possível cadastrar o veículo.')
                : undefined
          }}
        />
      </div>

      <SuppliersSection
        suppliers={suppliersData}
        isLoading={loadingSuppliers && isAuthenticated}
        isError={suppliersError}
        onCreateSupplier={(payload) => createSupplierMutation.mutate(payload)}
        createStatus={{
          isLoading: createSupplierStatus === 'pending',
          successMessage: createSupplierStatus === 'success' ? 'Fornecedor cadastrado com sucesso!' : undefined,
          errorMessage:
            createSupplierStatus === 'error'
              ? resolveErrorMessage(createSupplierMutation.error, 'Não foi possível cadastrar o fornecedor.')
              : undefined
        }}
      />
    </div>
  </SectionContainer>

  <SectionContainer id="checkin" title="Recepção & Check-in">
    <CheckinSection
      clients={clientsData}
      vehicles={vehiclesData}
      serviceOrders={serviceOrdersData}
      checkins={checkinsData}
      isLoading={loadingCheckins && isAuthenticated}
      isError={checkinsError}
      onCreateCheckin={(payload) => createCheckinMutation.mutate(payload)}
      createStatus={{
        isLoading: createCheckinStatus === 'pending',
        successMessage: createCheckinStatus === 'success' ? 'Check-in registrado com sucesso!' : undefined,
        errorMessage:
          createCheckinStatus === 'error'
            ? resolveErrorMessage(createCheckinMutation.error, 'Não foi possível registrar o check-in.')
            : undefined
      }}
    />
  </SectionContainer>

  <SectionContainer id="quotes" title="Comercial / Orçamentos">
    <QuotesSection
      clients={clientsData}
      vehicles={vehiclesData}
      quotes={quotesData}
      isLoading={loadingQuotes && isAuthenticated}
      isError={quotesError}
      onCreateQuote={(payload) => createQuoteMutation.mutate(payload)}
      createStatus={{
        isLoading: createQuoteStatus === 'pending',
        successMessage: createQuoteStatus === 'success' ? 'Orçamento criado com sucesso!' : undefined,
        errorMessage:
          createQuoteStatus === 'error'
            ? resolveErrorMessage(createQuoteMutation.error, 'Não foi possível criar o orçamento.')
            : undefined
      }}
          onUpdateStatus={(id, status) => quoteStatusMutation.mutate({ id, status })}
          statusMutation={{ isLoading: quoteStatusMutation.status === 'pending' }}
          onConvert={(id) => quoteConversionMutation.mutate({ id })}
          convertMutation={{ isLoading: quoteConversionMutation.status === 'pending' }}
        />
      </SectionContainer>

      <SectionContainer id="orders" title="Operações / Ordens de Serviço">
        <OrdersTable
          data={serviceOrdersData}
          isLoading={loadingOrders && isAuthenticated}
          isError={ordersError}
        />
      </SectionContainer>

      <SectionContainer id="inventory" title="Estoque & Reservas">
        <InventoryPanel
          products={productsData}
          reservations={reservationsData}
          isLoadingProducts={loadingProducts && isAuthenticated}
          isLoadingReservations={loadingReservations && isAuthenticated}
          isErrorProducts={productsError}
          isErrorReservations={reservationsError}
        />
      </SectionContainer>

      <SectionContainer id="finance" title="Financeiro — Contas a Receber">
        <FinanceTable
          data={receivablesData}
          isLoading={loadingReceivables && isAuthenticated}
          isError={receivablesError}
        />
      </SectionContainer>
    </Layout>
  );
}
