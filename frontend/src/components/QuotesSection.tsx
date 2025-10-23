import { FormEvent, useEffect, useMemo, useState } from 'react';

import type {
  Client,
  CreateQuotePayload,
  Quote,
  QuoteItem,
  QuoteTotals,
  Vehicle
} from '../types';
import { LoadingState } from './LoadingState';

interface QuotesSectionProps {
  clients: Client[];
  vehicles: Vehicle[];
  quotes: Quote[];
  isLoading: boolean;
  isError: boolean;
  onCreateQuote: (payload: CreateQuotePayload) => void;
  createStatus: { isLoading: boolean; successMessage?: string; errorMessage?: string };
  onUpdateStatus: (id: number, status: string) => void;
  statusMutation: { isLoading: boolean };
  onConvert: (id: number) => void;
  convertMutation: { isLoading: boolean };
}

type QuoteItemForm = {
  type: QuoteItem['type'];
  description: string;
  qty: number;
  unitPrice: number;
};

const emptyItem = (): QuoteItemForm => ({ type: 'service', description: '', qty: 1, unitPrice: 0 });

const initialQuoteForm = () => ({
  clientId: undefined as number | undefined,
  vehicleId: undefined as number | undefined,
  validityAt: '',
  notes: '',
  discount: 0,
  items: [emptyItem()]
});

const statusLabels: Record<Quote['status'], string> = {
  draft: 'Rascunho',
  sent: 'Enviado',
  partially_approved: 'Parcialmente aprovado',
  approved: 'Aprovado',
  rejected: 'Rejeitado',
  expired: 'Expirado'
};

export function QuotesSection({
  clients,
  vehicles,
  quotes,
  isLoading,
  isError,
  onCreateQuote,
  createStatus,
  onUpdateStatus,
  statusMutation,
  onConvert,
  convertMutation
}: QuotesSectionProps) {
  const [form, setForm] = useState(initialQuoteForm);

  const vehiclesByClient = useMemo(() => {
    const map = new Map<number, Vehicle[]>();
    vehicles.forEach((vehicle) => {
      const list = map.get(vehicle.clientId) ?? [];
      list.push(vehicle);
      map.set(vehicle.clientId, list);
    });
    return map;
  }, [vehicles]);

  const availableVehicles = form.clientId ? vehiclesByClient.get(form.clientId) ?? [] : [];

  const handleItemChange = (index: number, field: keyof QuoteItemForm, value: string | number) => {
    setForm((prev) => {
      const nextItems = prev.items.map((item, i) => (i === index ? { ...item, [field]: value } : item));
      return { ...prev, items: nextItems };
    });
  };

  const handleAddItem = () => {
    setForm((prev) => ({ ...prev, items: [...prev.items, emptyItem()] }));
  };

  const handleRemoveItem = (index: number) => {
    setForm((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }));
  };

  const totals = useMemo<QuoteTotals>(() => {
    const subtotal = form.items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
    const discount = Number(form.discount) || 0;
    return {
      subtotal,
      discount,
      total: subtotal - discount
    };
  }, [form.items, form.discount]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.clientId || !form.vehicleId) {
      return;
    }

    const preparedItems: QuoteItem[] = form.items
      .filter((item) => item.description.trim())
      .map((item) => ({
        type: item.type,
        description: item.description,
        qty: Number(item.qty),
        unitPrice: Number(item.unitPrice)
      }));

    if (preparedItems.length === 0) {
      return;
    }

    const payload: CreateQuotePayload = {
      clientId: form.clientId,
      vehicleId: form.vehicleId,
      validityAt: form.validityAt ? new Date(form.validityAt).toISOString() : undefined,
      notes: form.notes || undefined,
      items: preparedItems,
      totals
    };

    onCreateQuote(payload);
  };

  useEffect(() => {
    if (createStatus.successMessage) {
      setForm(initialQuoteForm());
    }
  }, [createStatus.successMessage]);

  return (
    <div className="quotes-section">
      <form className="client-form" onSubmit={handleSubmit}>
        <h3>Novo orçamento</h3>
        <div className="form-grid">
          <label>
            Cliente
            <select
              value={form.clientId ?? ''}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, clientId: event.target.value ? Number(event.target.value) : undefined, vehicleId: undefined }))
              }
              required
            >
              <option value="">Selecione...</option>
              {clients.map((client) => (
                <option value={client.id} key={client.id}>
                  {client.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Veículo
            <select
              value={form.vehicleId ?? ''}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, vehicleId: event.target.value ? Number(event.target.value) : undefined }))
              }
              required
              disabled={!form.clientId}
            >
              <option value="">{form.clientId ? 'Selecione...' : 'Escolha o cliente'}</option>
              {availableVehicles.map((vehicle) => (
                <option value={vehicle.id} key={vehicle.id}>
                  {vehicle.plate} — {vehicle.brand.name} {vehicle.model.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Validade
            <input
              type="date"
              value={form.validityAt}
              onChange={(event) => setForm((prev) => ({ ...prev, validityAt: event.target.value }))}
            />
          </label>
          <label>
            Desconto (R$)
            <input
              type="number"
              min={0}
              value={form.discount}
              onChange={(event) => setForm((prev) => ({ ...prev, discount: Number(event.target.value) }))}
            />
          </label>
        </div>

        <div className="quote-items">
          <header>
            <h4>Itens do orçamento</h4>
            <button type="button" onClick={handleAddItem}>
              + Adicionar item
            </button>
          </header>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th style={{ width: '120px' }}>Categoria</th>
                  <th>Descrição</th>
                  <th style={{ width: '110px' }}>Qtde</th>
                  <th style={{ width: '140px' }}>Valor unit.</th>
                  <th style={{ width: '120px' }}>Subtotal</th>
                  <th style={{ width: '60px' }}></th>
                </tr>
              </thead>
              <tbody>
                {form.items.map((item, index) => (
                  <tr key={index}>
                    <td>
                      <select
                        value={item.type}
                        onChange={(event) => handleItemChange(index, 'type', event.target.value)}
                      >
                        <option value="service">Serviço</option>
                        <option value="part">Peça</option>
                      </select>
                    </td>
                    <td>
                      <input
                        value={item.description}
                        onChange={(event) => handleItemChange(index, 'description', event.target.value)}
                        placeholder="Descrição do item"
                        required
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min={0.01}
                        step={0.01}
                        value={item.qty}
                        onChange={(event) => handleItemChange(index, 'qty', Number(event.target.value))}
                        required
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        step={0.01}
                        value={item.unitPrice}
                        onChange={(event) => handleItemChange(index, 'unitPrice', Number(event.target.value))}
                        required
                      />
                    </td>
                    <td>{(item.qty * item.unitPrice).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                    <td>
                      {form.items.length > 1 && (
                        <button type="button" onClick={() => handleRemoveItem(index)}>
                          Remover
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="quote-totals">
            <span>Subtotal: {totals.subtotal?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
            <span>Desconto: {totals.discount?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
            <strong>Total: {totals.total?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>
          </div>
        </div>

        <label>
          Observações gerais
          <textarea
            rows={2}
            value={form.notes}
            onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
          />
        </label>

        <button type="submit" disabled={createStatus.isLoading}>
          {createStatus.isLoading ? 'Salvando...' : 'Salvar orçamento'}
        </button>
        {createStatus.successMessage && <p className="form-feedback success">{createStatus.successMessage}</p>}
        {createStatus.errorMessage && <p className="form-feedback error">{createStatus.errorMessage}</p>}
      </form>

      <LoadingState isLoading={isLoading} isError={isError}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Número</th>
                <th>Cliente</th>
                <th>Veículo</th>
                <th>Status</th>
                <th>Total</th>
                <th>Validade</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map((quote) => (
                <tr key={quote.id}>
                  <td>{quote.number}</td>
                  <td>{quote.client.name}</td>
                  <td>
                    {quote.vehicle.plate} — {quote.vehicle.brand.name} {quote.vehicle.model.name}
                  </td>
                  <td>{statusLabels[quote.status]}</td>
                  <td>
                    {(quote.totals?.total ??
                      quote.items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0)
                    ).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                  <td>{quote.validityAt ? new Date(quote.validityAt).toLocaleDateString('pt-BR') : '--'}</td>
                  <td className="quote-actions">
                    <button
                      type="button"
                      disabled={statusMutation.isLoading}
                      onClick={() => onUpdateStatus(quote.id, 'sent')}
                    >
                      Enviar
                    </button>
                    <button
                      type="button"
                      disabled={statusMutation.isLoading}
                      onClick={() => onUpdateStatus(quote.id, 'approved')}
                    >
                      Aprovar
                    </button>
                    <button
                      type="button"
                      disabled={statusMutation.isLoading}
                      onClick={() => onUpdateStatus(quote.id, 'rejected')}
                    >
                      Rejeitar
                    </button>
                    <button
                      type="button"
                      disabled={
                        convertMutation.isLoading || Boolean(quote.serviceOrderId) || quote.status !== 'approved'
                      }
                      onClick={() => onConvert(quote.id)}
                    >
                      {quote.serviceOrderId
                        ? 'OS criada'
                        : quote.status === 'approved'
                          ? 'Gerar OS'
                          : 'Aprove o orçamento'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </LoadingState>
    </div>
  );
}
