import type { AccountReceivable } from '../types';
import { LoadingState } from './LoadingState';

interface FinanceTableProps {
  data: AccountReceivable[];
  isLoading: boolean;
  isError: boolean;
}

const statusLabel: Record<AccountReceivable['status'], string> = {
  open: 'Em aberto',
  partial: 'Parcial',
  received: 'Recebido',
  canceled: 'Cancelado'
};

export function FinanceTable({ data, isLoading, isError }: FinanceTableProps) {
  return (
    <LoadingState isLoading={isLoading} isError={isError}>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Ordem</th>
              <th>Vencimento</th>
              <th>Status</th>
              <th>Valor</th>
            </tr>
          </thead>
          <tbody>
            {data.slice(0, 10).map((entry) => (
              <tr key={entry.id}>
                <td>{entry.clientName}</td>
                <td>{entry.serviceOrderNumber ?? '--'}</td>
                <td>{new Date(entry.dueDate).toLocaleDateString('pt-BR')}</td>
                <td>{statusLabel[entry.status]}</td>
                <td>{entry.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </LoadingState>
  );
}
