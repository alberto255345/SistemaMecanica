import { useServiceOrders } from '../api/hooks';
import { OrdersTable } from '../components/OrdersTable';
import { SectionContainer } from '../components/Layout';

export function OrdersPage() {
  const {
    data: orders = [],
    isLoading: loadingOrders,
    isError: ordersError
  } = useServiceOrders(true);

  return (
    <SectionContainer id="operacoes" title="Operações / Ordens de Serviço">
      <OrdersTable data={orders} isLoading={loadingOrders} isError={ordersError} />
    </SectionContainer>
  );
}
