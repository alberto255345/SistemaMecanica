import { FormEvent, useState } from 'react';

import type { CreateSupplierPayload, Supplier } from '../types';
import { LoadingState } from './LoadingState';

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

export function SuppliersSection({
  suppliers,
  isLoading,
  isError,
  onCreateSupplier,
  createStatus
}: SuppliersSectionProps) {
  const [form, setForm] = useState(initialSupplier);
  const [addressText, setAddressText] = useState('');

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
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Documento</th>
                <th>Telefone</th>
                <th>E-mail</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.slice(0, 15).map((supplier) => (
                <tr key={supplier.id}>
                  <td>{supplier.name}</td>
                  <td>{supplier.doc}</td>
                  <td>{supplier.phone ?? '--'}</td>
                  <td>{supplier.email ?? '--'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </LoadingState>
    </div>
  );
}
