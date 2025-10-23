import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';

import type {
  Checkin,
  CheckinChecklistItem,
  CheckinDamage,
  CheckinPhoto,
  Client,
  CreateCheckinPayload,
  ServiceOrder,
  Vehicle
} from '../types';
import { LoadingState } from './LoadingState';

interface CheckinSectionProps {
  clients: Client[];
  vehicles: Vehicle[];
  serviceOrders: ServiceOrder[];
  checkins: Checkin[];
  isLoading: boolean;
  isError: boolean;
  onCreateCheckin: (payload: CreateCheckinPayload) => void;
  createStatus: { isLoading: boolean; successMessage?: string; errorMessage?: string };
}

interface CheckinFormState {
  clientId?: number;
  vehicleId?: number;
  serviceOrderId?: number;
  arrivedAt: string;
  kilometers: string;
  fuelLevel: string;
  notes: string;
  damages: string;
  photos: string;
}

const initialFormState = (): CheckinFormState => ({
  clientId: undefined,
  vehicleId: undefined,
  serviceOrderId: undefined,
  arrivedAt: new Date().toISOString().slice(0, 16),
  kilometers: '',
  fuelLevel: '',
  notes: '',
  damages: '',
  photos: ''
});

const splitLines = (value: string): string[] =>
  value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

export function CheckinSection({
  clients,
  vehicles,
  serviceOrders,
  checkins,
  isLoading,
  isError,
  onCreateCheckin,
  createStatus
}: CheckinSectionProps) {
  const [form, setForm] = useState<CheckinFormState>(initialFormState);

  const vehiclesByClient = useMemo(() => {
    const map = new Map<number, Vehicle[]>();
    vehicles.forEach((vehicle) => {
      const list = map.get(vehicle.clientId) ?? [];
      list.push(vehicle);
      map.set(vehicle.clientId, list);
    });
    return map;
  }, [vehicles]);

  const availableVehicles = form.clientId ? vehiclesByClient.get(form.clientId) ?? [] : vehicles;
  const openOrders = useMemo(
    () => serviceOrders.filter((order) => !['done', 'delivered', 'canceled'].includes(order.status)),
    [serviceOrders]
  );

  const handleSelect = (field: 'clientId' | 'vehicleId' | 'serviceOrderId') => (
    event: ChangeEvent<HTMLSelectElement>
  ) => {
    const value = event.target.value ? Number(event.target.value) : undefined;
    setForm((prev) => {
      const next = { ...prev, [field]: value } as CheckinFormState;
      if (field === 'clientId') {
        next.vehicleId = undefined;
      }
      return next;
    });
  };

  const handleInput = (field: Exclude<keyof CheckinFormState, 'clientId' | 'vehicleId' | 'serviceOrderId'>) => (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.clientId || !form.vehicleId) {
      return;
    }

    const checklist: CheckinChecklistItem[] = [];
    if (form.kilometers) {
      checklist.push({ key: 'quilometragem', value: Number(form.kilometers) });
    }
    if (form.fuelLevel) {
      checklist.push({ key: 'combustivel', value: form.fuelLevel });
    }

    const damageItems: CheckinDamage[] = splitLines(form.damages).map((description) => ({ description }));
    const photoItems: CheckinPhoto[] = splitLines(form.photos).map((url) => ({ url }));

    const payload: CreateCheckinPayload = {
      clientId: form.clientId,
      vehicleId: form.vehicleId,
      arrivedAt: new Date(form.arrivedAt).toISOString(),
      notes: form.notes || undefined,
      checklist: checklist.length ? checklist : undefined,
      damages: damageItems.length ? damageItems : undefined,
      photos: photoItems.length ? photoItems : undefined,
      serviceOrderId: form.serviceOrderId
    };

    onCreateCheckin(payload);
  };

  useEffect(() => {
    if (createStatus.successMessage) {
      setForm((prev) => ({
        ...initialFormState(),
        clientId: prev.clientId,
        vehicleId: prev.vehicleId
      }));
    }
  }, [createStatus.successMessage]);

  return (
    <div className="checkin-section">
      <form className="client-form" onSubmit={handleSubmit}>
        <h3>Registrar check-in</h3>
        <div className="form-grid">
          <label>
            Cliente
            <select value={form.clientId ?? ''} onChange={handleSelect('clientId')} required>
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
            <select value={form.vehicleId ?? ''} onChange={handleSelect('vehicleId')} required>
              <option value="">Selecione...</option>
              {availableVehicles.map((vehicle) => (
                <option value={vehicle.id} key={vehicle.id}>
                  {vehicle.plate} — {vehicle.brand} {vehicle.model}
                </option>
              ))}
            </select>
          </label>
          <label>
            Ordem de serviço (opcional)
            <select value={form.serviceOrderId ?? ''} onChange={handleSelect('serviceOrderId')}>
              <option value="">Sem vínculo</option>
              {openOrders.map((order) => (
                <option value={order.id} key={order.id}>
                  {order.number}
                </option>
              ))}
            </select>
          </label>
          <label>
            Data/Hora de chegada
            <input type="datetime-local" value={form.arrivedAt} onChange={handleInput('arrivedAt')} required />
          </label>
          <label>
            Quilometragem
            <input
              type="number"
              value={form.kilometers}
              onChange={handleInput('kilometers')}
              placeholder="Km atual"
            />
          </label>
          <label>
            Nível de combustível
            <input
              value={form.fuelLevel}
              onChange={handleInput('fuelLevel')}
              placeholder="Ex.: 1/2 tanque"
            />
          </label>
        </div>

        <label>
          Observações gerais
          <textarea rows={2} value={form.notes} onChange={handleInput('notes')} placeholder="Observações..." />
        </label>

        <label>
          Danos identificados (um por linha)
          <textarea
            rows={2}
            value={form.damages}
            onChange={handleInput('damages')}
            placeholder="Ex.: Risco no para-choque dianteiro"
          />
        </label>

        <label>
          Fotos (URLs, uma por linha)
          <textarea
            rows={2}
            value={form.photos}
            onChange={handleInput('photos')}
            placeholder="https://..."
          />
        </label>

        <button type="submit" disabled={createStatus.isLoading || !form.clientId || !form.vehicleId}>
          {createStatus.isLoading ? 'Registrando...' : 'Registrar chegada'}
        </button>
        {createStatus.successMessage && <p className="form-feedback success">{createStatus.successMessage}</p>}
        {createStatus.errorMessage && <p className="form-feedback error">{createStatus.errorMessage}</p>}
      </form>

      <LoadingState isLoading={isLoading} isError={isError}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Veículo</th>
                <th>Data</th>
                <th>Checklist</th>
              </tr>
            </thead>
            <tbody>
              {checkins.slice(0, 15).map((checkin) => (
                <tr key={checkin.id}>
                  <td>{clients.find((client) => client.id === checkin.clientId)?.name ?? checkin.clientId}</td>
                  <td>
                    {vehicles.find((vehicle) => vehicle.id === checkin.vehicleId)?.plate ?? checkin.vehicleId}
                  </td>
                  <td>{new Date(checkin.arrivedAt).toLocaleString('pt-BR')}</td>
                  <td>
                    {checkin.checklist && checkin.checklist.length > 0
                      ? checkin.checklist
                          .map((item) => `${item.key}: ${item.value}`)
                          .join('; ')
                      : '--'}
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
