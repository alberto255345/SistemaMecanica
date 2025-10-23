import type { Client } from '../types';
import { LoadingState } from './LoadingState';
import { ClientForm } from './ClientForm';

interface ClientsSectionProps {
  clients: Client[];
  isLoading: boolean;
  isError: boolean;
  onCreateClient: (payload: { name: string; phone?: string; document?: string; email?: string }) => void;
  createStatus: { isLoading: boolean; successMessage?: string; errorMessage?: string };
  disabled?: boolean;
}

export function ClientsSection({
  clients,
  isLoading,
  isError,
  onCreateClient,
  createStatus,
  disabled
}: ClientsSectionProps) {
  return (
    <div className="clients-section">
      <ClientForm
        onSubmit={onCreateClient}
        isLoading={createStatus.isLoading}
        feedback={
          createStatus.successMessage
            ? { type: 'success', message: createStatus.successMessage }
            : createStatus.errorMessage
              ? { type: 'error', message: createStatus.errorMessage }
              : null
        }
        disabled={disabled}
      />

      <LoadingState isLoading={isLoading} isError={isError}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Telefone</th>
                <th>Documento</th>
                <th>Criado em</th>
              </tr>
            </thead>
            <tbody>
              {clients.slice(0, 10).map((client) => (
                <tr key={client.id}>
                  <td>{client.name}</td>
                  <td>{client.phone ?? '--'}</td>
                  <td>{client.document ?? '--'}</td>
                  <td>{new Date(client.createdAt).toLocaleDateString('pt-BR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </LoadingState>
    </div>
  );
}
