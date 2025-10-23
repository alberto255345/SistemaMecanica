import type { ServiceOrder } from '../types';
import { LoadingState } from './LoadingState';

interface OrdersTableProps {
  data: ServiceOrder[];
  isLoading: boolean;
  isError: boolean;
}

const statusLabel: Record<ServiceOrder['status'], string> = {
  open: 'Aberta',
  in_progress: 'Em execução',
  on_hold: 'Pausada',
  awaiting_parts: 'Aguardando peças',
  awaiting_approval: 'Aguardando aprovação',
  done: 'Concluída',
  delivered: 'Entregue',
  canceled: 'Cancelada'
};

export function OrdersTable({ data, isLoading, isError }: OrdersTableProps) {
  return (
    <LoadingState isLoading={isLoading} isError={isError}>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Status</th>
              <th>Cliente</th>
              <th>Veículo</th>
              <th>Aberta em</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {data.slice(0, 10).map((order) => (
              <tr key={order.id}>
                <td>{order.number}</td>
                <td>
                  <span className={`status status-${order.status}`}>{statusLabel[order.status]}</span>
                </td>
                <td>{order.client.name}</td>
                <td>
                  {order.vehicle.brand.name} {order.vehicle.model.name} — {order.vehicle.plate}
                </td>
                <td>{new Date(order.openedAt).toLocaleDateString('pt-BR')}</td>
                <td>
                  {order.totals?.total !== undefined
                    ? order.totals.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
                    : '--'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </LoadingState>
  );
}
