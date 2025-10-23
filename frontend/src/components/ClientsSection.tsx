import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';

import type { Client, ClientHistoryEntry, UpdateClientPayload } from '../types';
import { LoadingState } from './LoadingState';
import { ClientForm } from './ClientForm';
import { useClientHistory, useUpdateClient } from '../api/hooks';

interface ClientsSectionProps {
  clients: Client[];
  isLoading: boolean;
  isError: boolean;
  onCreateClient: (payload: { name: string; phone?: string; document?: string; email?: string }) => void;
  createStatus: { isLoading: boolean; successMessage?: string; errorMessage?: string };
  disabled?: boolean;
}

interface ClientEditFormState {
  name: string;
  document: string;
  phone: string;
  email: string;
}

const formatHistoryAction = (action: string): string => {
  switch (action) {
    case 'create':
      return 'Criação';
    case 'update':
      return 'Atualização';
    default:
      return action;
  }
};

const formatValue = (value?: string | null): string => {
  if (!value) {
    return 'não informado';
  }
  return value;
};

const buildHistoryDetails = (entry: ClientHistoryEntry): string[] => {
  if (entry.action === 'create') {
    return ['Cliente cadastrado'];
  }

  if (entry.action === 'update' && entry.payload.before && entry.payload.after) {
    const before = entry.payload.before;
    const after = entry.payload.after;
    const changes: string[] = [];

    if (before.name !== after.name) {
      changes.push(`Nome atualizado para "${after.name}"`);
    }

    if ((before.document ?? null) !== (after.document ?? null)) {
      changes.push(`Documento: ${formatValue(after.document)}`);
    }

    if ((before.phone ?? null) !== (after.phone ?? null)) {
      changes.push(`Telefone: ${formatValue(after.phone)}`);
    }

    if ((before.email ?? null) !== (after.email ?? null)) {
      changes.push(`E-mail: ${formatValue(after.email)}`);
    }

    return changes.length ? changes : ['Atualização registrada'];
  }

  return ['Atualização registrada'];
};

export function ClientsSection({
  clients,
  isLoading,
  isError,
  onCreateClient,
  createStatus,
  disabled
}: ClientsSectionProps) {
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [editForm, setEditForm] = useState<ClientEditFormState | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [editFeedback, setEditFeedback] = useState<string | null>(null);
  const [historyClientId, setHistoryClientId] = useState<number | null>(null);

  const updateClientMutation = useUpdateClient();
  const historyQuery = useClientHistory(historyClientId ?? undefined, historyClientId !== null);
  const historyEntries = historyQuery.data ?? [];
  const historyTarget = useMemo(() => {
    if (historyClientId === null) {
      return null;
    }
    return clients.find((client) => client.id === historyClientId) ?? null;
  }, [clients, historyClientId]);

  useEffect(() => {
    if (editFeedback) {
      const timeout = window.setTimeout(() => setEditFeedback(null), 4000);
      return () => window.clearTimeout(timeout);
    }
    return undefined;
  }, [editFeedback]);

  const beginEdit = (client: Client) => {
    setEditingClient(client);
    setEditForm({
      name: client.name,
      document: client.document ?? '',
      phone: client.phone ?? '',
      email: client.email ?? ''
    });
    setEditError(null);
    updateClientMutation.reset();
  };

  const closeEdit = () => {
    setEditingClient(null);
    setEditForm(null);
    setEditError(null);
    updateClientMutation.reset();
  };

  const handleEditChange =
    (field: keyof ClientEditFormState) => (event: ChangeEvent<HTMLInputElement>) => {
      if (!editForm) {
        return;
      }
      setEditForm({ ...editForm, [field]: event.target.value });
    };

  const handleEditSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!editingClient || !editForm) {
      return;
    }

    const payload: UpdateClientPayload = {
      name: editForm.name.trim() || editingClient.name,
      document: editForm.document.trim() || null,
      phone: editForm.phone.trim() || null,
      email: editForm.email.trim() || null
    };

    try {
      await updateClientMutation.mutateAsync({ id: editingClient.id, payload });
      setEditFeedback('Cliente atualizado com sucesso!');
      closeEdit();
    } catch (error) {
      setEditError(error instanceof Error ? error.message : 'Não foi possível atualizar o cliente.');
    }
  };

  const openHistory = (clientId: number) => {
    setHistoryClientId(clientId);
  };

  const closeHistory = () => {
    setHistoryClientId(null);
  };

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
          {editFeedback && <p className="form-feedback success">{editFeedback}</p>}
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Telefone</th>
                <th>Documento</th>
                <th>Criado em</th>
                <th>Atualizado em</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {clients.slice(0, 10).map((client) => (
                <tr key={client.id}>
                  <td>{client.name}</td>
                  <td>{client.phone ?? '--'}</td>
                  <td>{client.document ?? '--'}</td>
                  <td>{new Date(client.createdAt).toLocaleDateString('pt-BR')}</td>
                  <td>{new Date(client.updatedAt).toLocaleDateString('pt-BR')}</td>
                  <td>
                    <div className="table-actions">
                      <button type="button" className="link-button" onClick={() => openHistory(client.id)}>
                        Histórico
                      </button>
                      <button type="button" className="link-button" onClick={() => beginEdit(client)}>
                        Editar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </LoadingState>

      {editingClient && editForm && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <header className="modal-header">
              <div>
                <h4>Editar cliente</h4>
                <p className="muted">ID #{editingClient.id}</p>
              </div>
              <button type="button" className="modal-close" onClick={closeEdit}>
                Fechar
              </button>
            </header>

            <form className="modal-form" onSubmit={handleEditSubmit}>
              <label>
                Nome
                <input value={editForm.name} onChange={handleEditChange('name')} required />
              </label>
              <label>
                Documento
                <input value={editForm.document} onChange={handleEditChange('document')} placeholder="CPF/CNPJ" />
              </label>
              <label>
                Telefone
                <input value={editForm.phone} onChange={handleEditChange('phone')} placeholder="Telefone" />
              </label>
              <label>
                E-mail
                <input type="email" value={editForm.email} onChange={handleEditChange('email')} placeholder="E-mail" />
              </label>

              <footer className="modal-actions">
                <button type="submit" disabled={updateClientMutation.status === 'pending'}>
                  {updateClientMutation.status === 'pending' ? 'Salvando...' : 'Salvar alterações'}
                </button>
                <button type="button" className="secondary-button" onClick={closeEdit}>
                  Cancelar
                </button>
              </footer>
              {editError && <p className="form-feedback error">{editError}</p>}
            </form>
          </div>
        </div>
      )}

      {historyClientId !== null && (
        <div className="side-panel-backdrop">
          <div className="side-panel">
            <header className="side-panel-header">
              <div>
                <h4>Histórico do cliente</h4>
                {historyTarget && <p className="muted">{historyTarget.name}</p>}
              </div>
              <button type="button" className="modal-close" onClick={closeHistory}>
                Fechar
              </button>
            </header>
            <div className="side-panel-body">
              {historyQuery.isLoading && <p>Carregando histórico...</p>}
              {historyQuery.isError && (
                <p className="form-feedback error">
                  {historyQuery.error instanceof Error
                    ? historyQuery.error.message
                    : 'Não foi possível carregar o histórico.'}
                </p>
              )}
              {!historyQuery.isLoading && !historyQuery.isError && (
                <ul className="history-list">
                  {historyEntries.length === 0 ? (
                    <li className="muted">Nenhuma alteração registrada.</li>
                  ) : (
                    historyEntries.map((entry) => (
                      <li key={entry.id}>
                        <span className="history-meta">
                          {new Date(entry.createdAt).toLocaleString('pt-BR')} · {formatHistoryAction(entry.action)}
                        </span>
                        <ul className="history-detail-list">
                          {buildHistoryDetails(entry).map((detail, index) => (
                            <li key={`${entry.id}-detail-${index}`}>{detail}</li>
                          ))}
                        </ul>
                      </li>
                    ))
                  )}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
