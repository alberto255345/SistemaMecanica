import { FormEvent, useMemo, useState } from 'react';

import type { Client, CreateVehiclePayload, Vehicle } from '../types';
import { LoadingState } from './LoadingState';

interface VehiclesSectionProps {
  clients: Client[];
  vehicles: Vehicle[];
  isLoading: boolean;
  isError: boolean;
  onCreateVehicle: (payload: CreateVehiclePayload) => void;
  createStatus: { isLoading: boolean; successMessage?: string; errorMessage?: string };
}

const initialVehicle: Omit<CreateVehiclePayload, 'clientId'> & { clientId?: number } = {
  clientId: undefined,
  plate: '',
  brand: '',
  model: '',
  year: new Date().getFullYear(),
  engine: ''
};

export function VehiclesSection({
  clients,
  vehicles,
  isLoading,
  isError,
  onCreateVehicle,
  createStatus
}: VehiclesSectionProps) {
  const [form, setForm] = useState(initialVehicle);

  const options = useMemo(() => clients.map((client) => ({ value: client.id, label: client.name })), [clients]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.clientId) {
      return;
    }

    onCreateVehicle({
      clientId: form.clientId,
      plate: form.plate.toUpperCase(),
      brand: form.brand,
      model: form.model,
      year: Number(form.year),
      engine: form.engine ?? undefined
    });

    setForm((prev) => ({ ...initialVehicle, clientId: prev.clientId }));
  };

  return (
    <div className="vehicles-section">
      <form className="client-form" onSubmit={handleSubmit}>
        <h3>Cadastrar veículo</h3>
        <div className="form-grid">
          <label>
            Cliente
            <select
              value={form.clientId ?? ''}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, clientId: Number(event.target.value) || undefined }))
              }
              required
            >
              <option value="">Selecione...</option>
              {options.map((option) => (
                <option value={option.value} key={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Placa
            <input
              value={form.plate}
              onChange={(event) => setForm((prev) => ({ ...prev, plate: event.target.value }))}
              placeholder="ABC1D23"
              required
            />
          </label>
          <label>
            Marca
            <input
              value={form.brand}
              onChange={(event) => setForm((prev) => ({ ...prev, brand: event.target.value }))}
              placeholder="Marca"
              required
            />
          </label>
          <label>
            Modelo
            <input
              value={form.model}
              onChange={(event) => setForm((prev) => ({ ...prev, model: event.target.value }))}
              placeholder="Modelo"
              required
            />
          </label>
          <label>
            Ano
            <input
              type="number"
              value={form.year}
              onChange={(event) => setForm((prev) => ({ ...prev, year: Number(event.target.value) }))}
              min={1950}
              max={new Date().getFullYear() + 1}
              required
            />
          </label>
          <label>
            Motor
            <input
              value={form.engine ?? ''}
              onChange={(event) => setForm((prev) => ({ ...prev, engine: event.target.value }))}
              placeholder="1.6 16V"
            />
          </label>
        </div>
        <button type="submit" disabled={createStatus.isLoading || !form.clientId}>
          {createStatus.isLoading ? 'Salvando...' : 'Adicionar veículo'}
        </button>
        {createStatus.successMessage && <p className="form-feedback success">{createStatus.successMessage}</p>}
        {createStatus.errorMessage && <p className="form-feedback error">{createStatus.errorMessage}</p>}
      </form>

      <LoadingState isLoading={isLoading} isError={isError}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Placa</th>
                <th>Modelo</th>
                <th>Ano</th>
                <th>Cliente</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.slice(0, 15).map((vehicle) => (
                <tr key={vehicle.id}>
                  <td>{vehicle.plate}</td>
                  <td>
                    {vehicle.brand} {vehicle.model}
                  </td>
                  <td>{vehicle.year}</td>
                  <td>{clients.find((client) => client.id === vehicle.clientId)?.name ?? '#' + vehicle.clientId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </LoadingState>
    </div>
  );
}
