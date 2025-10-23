import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';

import { useLogin } from './api/hooks';
import { setAuthToken } from './api/client';
import { Layout } from './components/Layout';
import { FullScreenLogin } from './components/FullScreenLogin';
import { DashboardPage } from './pages/DashboardPage';
import { MasterDataPage } from './pages/MasterDataPage';
import { CheckinPage } from './pages/CheckinPage';
import { QuotesPage } from './pages/QuotesPage';
import { OrdersPage } from './pages/OrdersPage';
import { InventoryPage } from './pages/InventoryPage';
import { FinancePage } from './pages/FinancePage';
import { ConfigPage } from './pages/ConfigPage';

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

function readStoredToken(): { token: string; subject: string | null } {
  const stored = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!stored) {
    return { token: '', subject: null };
  }

  const payload = decodeToken(stored);
  if (!payload) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    return { token: '', subject: null };
  }

  if (payload.exp && payload.exp * 1000 <= Date.now()) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    return { token: '', subject: null };
  }

  if (payload.sub) {
    localStorage.setItem(USER_STORAGE_KEY, payload.sub);
  }

  setAuthToken(stored);

  return { token: stored, subject: payload.sub ?? null };
}

export default function App() {
  const stored = readStoredToken();
  const [token, setToken] = useState<string>(stored.token);
  const [userName, setUserName] = useState<string | null>(
    stored.subject ?? localStorage.getItem(USER_STORAGE_KEY)
  );
  const [sessionMessage, setSessionMessage] = useState<string | null>(null);

  const loginMutation = useLogin();
  const queryClient = useQueryClient();

  const handleLogout = useCallback(
    (message?: string) => {
      setAuthToken(undefined);
      setToken('');
      setUserName(null);
      setSessionMessage(message ?? null);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      queryClient.clear();
      loginMutation.reset();
    },
    [loginMutation, queryClient]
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

      const timeout = setTimeout(
        () => handleLogout('Sessão expirada. Faça login novamente.'),
        expiresAt - Date.now()
      );
      return () => clearTimeout(timeout);
    }

    return undefined;
  }, [token, handleLogout]);

  useEffect(() => {
    if (loginMutation.isSuccess && loginMutation.data) {
      const newToken = loginMutation.data.token;
      const payload = decodeToken(newToken);
      setAuthToken(newToken);
      setToken(newToken);
      localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
      if (payload?.sub) {
        setUserName(payload.sub);
        localStorage.setItem(USER_STORAGE_KEY, payload.sub);
      }
      setSessionMessage(null);
    }
  }, [loginMutation.isSuccess, loginMutation.data]);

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
    <BrowserRouter>
      <Routes>
        <Route element={<Layout userName={userName ?? null} onLogout={() => handleLogout('Sessão encerrada.')} />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/cadastros" element={<MasterDataPage />} />
          <Route path="/checkin" element={<CheckinPage />} />
          <Route path="/orcamentos" element={<QuotesPage />} />
          <Route path="/operacoes" element={<OrdersPage />} />
          <Route path="/estoque" element={<InventoryPage />} />
          <Route path="/financeiro" element={<FinancePage />} />
          <Route path="/configuracoes" element={<ConfigPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
