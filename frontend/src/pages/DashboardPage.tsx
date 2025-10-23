import { useMemo } from 'react';

import {
  useLatestClients,
  useProducts,
  useReceivables,
  useServiceOrders
} from '../api/hooks';
import { LoadingState } from '../components/LoadingState';
import { MetricsGrid } from '../components/MetricsGrid';
import { SectionContainer } from '../components/Layout';

export function DashboardPage() {
  const { data: clients = [], isLoading: loadingClients, isError: clientsError } = useLatestClients(true);
  const { data: orders = [], isLoading: loadingOrders, isError: ordersError } = useServiceOrders(true);
  const { data: receivables = [], isLoading: loadingReceivables, isError: receivablesError } = useReceivables(true);
  const { data: products = [], isLoading: loadingProducts, isError: productsError } = useProducts(true);

  const metrics = useMemo(() => {
    const openOrders = orders.filter((order) => !['done', 'delivered'].includes(order.status));
    const openReceivables = receivables.filter((entry) => entry.status === 'open');
    const totalReceivables = openReceivables.reduce((acc, entry) => acc + (entry.amount ?? 0), 0);
    const lowStock = products.filter((item) => item.minStock && item.stock < item.minStock);

    return [
      { label: 'Ordens em andamento', value: String(openOrders.length) },
      { label: 'Recebimentos pendentes', value: totalReceivables.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) },
      { label: 'Clientes cadastrados', value: String(clients.length) },
      { label: 'Produtos com baixo estoque', value: String(lowStock.length) }
    ];
  }, [orders, receivables, products, clients.length]);

  const isLoading = loadingClients || loadingOrders || loadingReceivables || loadingProducts;
  const isError = clientsError || ordersError || receivablesError || productsError;

  return (
    <SectionContainer id="dashboard" title="Resumo geral">
      <LoadingState isLoading={isLoading} isError={isError}>
        <MetricsGrid items={metrics} />
      </LoadingState>
    </SectionContainer>
  );
}
