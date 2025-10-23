import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';

import type { CreateSupplierPayload, Supplier, SupplierHistoryEntry, UpdateSupplierPayload } from '../types';
import { LoadingState } from './LoadingState';
import { useSupplierHistory, useUpdateSupplier } from '../api/hooks';

interface SuppliersSectionProps {
  suppliers: Supplier[];
  isLoading: boolean;
  isError: boolean;
  onCreateSupplier: (payload: CreateSupplierPayload) => void;
  createStatus: { isLoading: boolean; successMessage?: string; errorMessage?: string };
}

const initialSupplier: CreateSupplierPayload = {
  name: '',
  doc: '',
  email: '',
  phone: '',
  address: undefined
};

interface SupplierEditFormState {
  name: string;
  doc: string;
  email: string;
  phone: string;
  address: string;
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

const buildHistoryDetails = (entry: SupplierHistoryEntry): string[] => {
  if (entry.action === 'create') {
    return ['Fornecedor cadastrado'];
  }

  if (entry.action === 'update' && entry.payload.before && entry.payload.after) {
    const before = entry.payload.before;
    const after = entry.payload.after;
    const changes: string[] = [];

    if (before.name !== after.name) {
      changes.push(`Nome atualizado para "${after.name}"`);
    }

    if ((before.doc ?? null) !== (after.doc ?? null)) {
      changes.push(`Documento: ${formatValue(after.doc)}`);
    }

    if ((before.email ?? null) !== (after.email ?? null)) {
      changes.push(`E-mail: ${formatValue(after.email)}`);
    }

    if ((before.phone ?? null) !== (after.phone ?? null)) {
      changes.push(`Telefone: ${formatValue(after.phone)}`);
    }

    if (JSON.stringify(before.address) !== JSON.stringify(after.address)) {
      changes.push(`Endereço atualizado`);
    }

    return changes.length ? changes : ['Atualização registrada'];
  }

  return ['Atualização registrada'];
};

export function SuppliersSection({
  suppliers,
  isLoading,
  isError,
  onCreateSupplier,
  createStatus
}: SuppliersSectionProps) {
  const [form, setForm] = useState(initialSupplier);
  const [addressText, setAddressText] = useState('');
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [editForm, setEditForm] = useState<SupplierEditFormState | null>(null);
  const [editAddressText, setEditAddressText] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [editFeedback, setEditFeedback] = useState<string | null>(null);
  const [historySupplierId, setHistorySupplierId] = useState<number | null>(null);

  const updateSupplierMutation = useUpdateSupplier();
  const historyQuery = useSupplierHistory(historySupplierId ?? undefined, historySupplierId !== null);
  const historyEntries = historyQuery.data ?? [];
  const historyTarget = useMemo(() => {
    if (historySupplierId === null) {
      return null;
    }
    return suppliers.find((supplier) => supplier.id === historySupplierId) ?? null;
  }, [suppliers, historySupplierId]);

  useEffect(() => {
    if (editFeedback) {
      const timeout = window.setTimeout(() => setEditFeedback(null), 4000);
      return () => window.clearTimeout(timeout);
    }
    return undefined;
  }, [editFeedback]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    let address: Record<string, unknown> | undefined;
    if (addressText.trim()) {
      try {
        address = JSON.parse(addressText);
      } catch (error) {
        alert('Endereço deve ser um JSON válido.');
        return;
      }
    }

    onCreateSupplier({
      name: form.name,
      doc: form.doc,
      email: form.email || undefined,
      phone: form.phone || undefined,
      address
    });

    setForm(initialSupplier);
    setAddressText('');
  };

  const beginEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setEditForm({
      name: supplier.name,
      doc: supplier.doc,
      email: supplier.email ?? '',
      phone: supplier.phone ?? '',
      address: supplier.address ? JSON.stringify(supplier.address, null, 2) : ''
    });
    setEditAddressText(supplier.address ? JSON.stringify(supplier.address, null, 2) : '');
    setEditError(null);
    updateSupplierMutation.reset();
  };

  const closeEdit = () => {
    setEditingSupplier(null);
    setEditForm(null);
    setEditAddressText('');
    setEditError(null);
    updateSupplierMutation.reset();
  };

  const handleEditChange =
    (field: keyof SupplierEditFormState) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (!editForm) {
        return;
      }
      setEditForm({ ...editForm, [field]: event.target.value });
    };

  const handleEditSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!editingSupplier || !editForm) {
      return;
    }

    let address: Record<string, unknown> | null = null;
    if (editAddressText.trim()) {
      try {
        address = JSON.parse(editAddressText);
      } catch (error) {
        setEditError('Endereço deve ser um JSON válido.');
        return;
      }
    }

    const payload: UpdateSupplierPayload = {
      name: editForm.name.trim() || editingSupplier.name,
      doc: editForm.doc.trim() || editingSupplier.doc,
      email: editForm.email.trim() || null,
      phone: editForm.phone.trim() || null,
      address
    };

    try {
      await updateSupplierMutation.mutateAsync({ id: editingSupplier.id, payload });
      setEditFeedback('Fornecedor atualizado com sucesso!');
      closeEdit();
    } catch (error) {
      setEditError(error instanceof Error ? error.message : 'Não foi possível atualizar o fornecedor.');
    }
  };

  const openHistory = (supplierId: number) => {
    setHistorySupplierId(supplierId);
  };

  const closeHistory = () => {
    setHistorySupplierId(null);
  };

  return (
    <div className="suppliers-section">
      <form className="client-form" onSubmit={handleSubmit}>
        <h3>Cadastrar fornecedor</h3>
        <div className="form-grid">
          <label>
            Razão social / Nome *
            <input
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="Fornecedor LTDA"
              required
            />
          </label>
          <label>
            Documento *
            <input
              value={form.doc}
              onChange={(event) => setForm((prev) => ({ ...prev, doc: event.target.value }))}
              placeholder="CNPJ"
              required
            />
          </label>
          <label>
            Telefone
            <input
              value={form.phone}
              onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
              placeholder="(00) 0000-0000"
            />
          </label>
          <label>
            E-mail
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              placeholder="contato@fornecedor.com"
            />
          </label>
        </div>

        <label>
          Endereço (JSON opcional)
          <textarea
            rows={3}
            value={addressText}
            onChange={(event) => setAddressText(event.target.value)}
            placeholder='{"street":"Rua A","city":"São Paulo"}'
          />
        </label>

        <button type="submit" disabled={createStatus.isLoading}>
          {createStatus.isLoading ? 'Salvando...' : 'Adicionar fornecedor'}
        </button>
        {createStatus.successMessage && <p className="form-feedback success">{createStatus.successMessage}</p>}
        {createStatus.errorMessage && <p className="form-feedback error">{createStatus.errorMessage}</p>}
      </form>

      <LoadingState isLoading={isLoading} isError={isError}>
        <div className="table-wrapper">
          {editFeedback && <p className="form-feedback success">{editFeedback}</p>}
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Documento</th>
                <th>Telefone</th>
                <th>E-mail</th>
                <th>Criado em</th>
                <th>Atualizado em</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.slice(0, 15).map((supplier) => (
                <tr key={supplier.id}>
                  <td>{supplier.name}</td>
                  <td>{supplier.doc}</td>
                  <td>{supplier.phone ?? '--'}</td>
                  <td>{supplier.email ?? '--'}</td>
                  <td>{new Date(supplier.createdAt).toLocaleDateString('pt-BR')}</td>
                  <td>{new Date(supplier.updatedAt).toLocaleDateString('pt-BR')}</td>
                  <td>
                    <div className="table-actions">
                      <button type="button" className="link-button" onClick={() => openHistory(supplier.id)}>
                        Histórico
                      </button>
                      <button type="button" className="link-button" onClick={() => beginEdit(supplier)}>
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

      {editingSupplier && editForm && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <header className="modal-header">
              <div>
                <h4>Editar fornecedor</h4>
                <p className="muted">ID #{editingSupplier.id} - {editingSupplier.name}</p>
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
                <input value={editForm.doc} onChange={handleEditChange('doc')} required />
              </label>
              <label>
                E-mail
                <input type="email" value={editForm.email} onChange={handleEditChange('email')} placeholder="E-mail" />
              </label>
              <label>
                Telefone
                <input value={editForm.phone} onChange={handleEditChange('phone')} placeholder="Telefone" />
              </label>
              <label>
                Endereço (JSON)
                <textarea
                  value={editAddressText}
                  onChange={(e) => setEditAddressText(e.target.value)}
                  placeholder='{"street": "Rua das Flores", "number": "123", "city": "São Paulo", "state": "SP"}'
                  rows={4}
                />
              </label>

              <footer className="modal-actions">
                <button type="submit" disabled={updateSupplierMutation.status === 'pending'}>
                  {updateSupplierMutation.status === 'pending' ? 'Salvando...' : 'Salvar alterações'}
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

      {historySupplierId !== null && (
        <div className="side-panel-backdrop">
          <div className="side-panel">
            <header className="side-panel-header">
              <div>
                <h4>Histórico do fornecedor</h4>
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
