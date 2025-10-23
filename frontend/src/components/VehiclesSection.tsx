import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';

import type { Client, CreateVehiclePayload, Vehicle, VehicleHistoryEntry, UpdateVehiclePayload } from '../types';
import { LoadingState } from './LoadingState';
import { BrandSelect } from './BrandSelect';
import { ModelSelect } from './ModelSelect';
import { useVehicleHistory, useUpdateVehicle } from '../api/hooks';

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
  brandId: 0,
  modelId: 0,
  year: new Date().getFullYear(),
  engine: ''
};

interface VehicleEditFormState {
  plate: string;
  brandId: number;
  modelId: number;
  year: number;
  engine: string;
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

const formatValue = (value?: string | number | null): string => {
  if (!value) {
    return 'não informado';
  }
  return String(value);
};

const buildHistoryDetails = (entry: VehicleHistoryEntry): string[] => {
  if (entry.action === 'create') {
    return ['Veículo cadastrado'];
  }

  if (entry.action === 'update' && entry.payload.before && entry.payload.after) {
    const before = entry.payload.before;
    const after = entry.payload.after;
    const changes: string[] = [];

    if (before.plate !== after.plate) {
      changes.push(`Placa atualizada para "${after.plate}"`);
    }

    if (before.brand.id !== after.brand.id) {
      changes.push(`Marca: ${after.brand.name}`);
    }

    if (before.model.id !== after.model.id) {
      changes.push(`Modelo: ${after.model.name}`);
    }

    if (before.year !== after.year) {
      changes.push(`Ano: ${after.year}`);
    }

    if ((before.engine ?? null) !== (after.engine ?? null)) {
      changes.push(`Motor: ${formatValue(after.engine)}`);
    }

    return changes.length ? changes : ['Atualização registrada'];
  }

  return ['Atualização registrada'];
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
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [editForm, setEditForm] = useState<VehicleEditFormState | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [editFeedback, setEditFeedback] = useState<string | null>(null);
  const [historyVehicleId, setHistoryVehicleId] = useState<number | null>(null);

  const updateVehicleMutation = useUpdateVehicle();
  const historyQuery = useVehicleHistory(historyVehicleId ?? undefined, historyVehicleId !== null);
  const historyEntries = historyQuery.data ?? [];
  const historyTarget = useMemo(() => {
    if (historyVehicleId === null) {
      return null;
    }
    return vehicles.find((vehicle) => vehicle.id === historyVehicleId) ?? null;
  }, [vehicles, historyVehicleId]);

  const options = useMemo(() => clients.map((client) => ({ value: client.id, label: client.name })), [clients]);

  useEffect(() => {
    if (editFeedback) {
      const timeout = window.setTimeout(() => setEditFeedback(null), 4000);
      return () => window.clearTimeout(timeout);
    }
    return undefined;
  }, [editFeedback]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.clientId) {
      return;
    }

    onCreateVehicle({
      clientId: form.clientId,
      plate: form.plate.toUpperCase(),
      brandId: form.brandId,
      modelId: form.modelId,
      year: Number(form.year),
      engine: form.engine ?? undefined
    });

    setForm((prev) => ({ ...initialVehicle, clientId: prev.clientId }));
  };

  const beginEdit = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setEditForm({
      plate: vehicle.plate,
      brandId: vehicle.brand.id,
      modelId: vehicle.model.id,
      year: vehicle.year,
      engine: vehicle.engine ?? ''
    });
    setEditError(null);
    updateVehicleMutation.reset();
  };

  const closeEdit = () => {
    setEditingVehicle(null);
    setEditForm(null);
    setEditError(null);
    updateVehicleMutation.reset();
  };

  const handleEditChange =
    (field: keyof VehicleEditFormState) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      if (!editForm) {
        return;
      }
      setEditForm({ ...editForm, [field]: event.target.value });
    };

  const handleEditSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!editingVehicle || !editForm) {
      return;
    }

    const payload: UpdateVehiclePayload = {
      plate: editForm.plate.trim() || editingVehicle.plate,
      brandId: editForm.brandId || editingVehicle.brand.id,
      modelId: editForm.modelId || editingVehicle.model.id,
      year: editForm.year || editingVehicle.year,
      engine: editForm.engine.trim() || null
    };

    try {
      await updateVehicleMutation.mutateAsync({ id: editingVehicle.id, payload });
      setEditFeedback('Veículo atualizado com sucesso!');
      closeEdit();
    } catch (error) {
      setEditError(error instanceof Error ? error.message : 'Não foi possível atualizar o veículo.');
    }
  };

  const openHistory = (vehicleId: number) => {
    setHistoryVehicleId(vehicleId);
  };

  const closeHistory = () => {
    setHistoryVehicleId(null);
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
            <BrandSelect
              value={form.brandId || null}
              onChange={(value) => setForm((prev) => ({ 
                ...prev, 
                brandId: value || 0,
                modelId: 0 // Reset model when brand changes
              }))}
            />
          </label>
          <label>
            Modelo
            <ModelSelect
              value={form.modelId || null}
              onChange={(value) => setForm((prev) => ({ ...prev, modelId: value || 0 }))}
              brandId={form.brandId || null}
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
        <button type="submit" disabled={createStatus.isLoading || !form.clientId || !form.brandId || !form.modelId}>
          {createStatus.isLoading ? 'Salvando...' : 'Adicionar veículo'}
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
                <th>Placa</th>
                <th>Marca</th>
                <th>Modelo</th>
                <th>Ano</th>
                <th>Cliente</th>
                <th>Criado em</th>
                <th>Atualizado em</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.slice(0, 15).map((vehicle) => (
                <tr key={vehicle.id}>
                  <td>{vehicle.plate}</td>
                  <td>{vehicle.brand.name}</td>
                  <td>{vehicle.model.name}</td>
                  <td>{vehicle.year}</td>
                  <td>{clients.find((client) => client.id === vehicle.clientId)?.name ?? '#' + vehicle.clientId}</td>
                  <td>{new Date(vehicle.createdAt).toLocaleDateString('pt-BR')}</td>
                  <td>{new Date(vehicle.updatedAt).toLocaleDateString('pt-BR')}</td>
                  <td>
                    <div className="table-actions">
                      <button type="button" className="link-button" onClick={() => openHistory(vehicle.id)}>
                        Histórico
                      </button>
                      <button type="button" className="link-button" onClick={() => beginEdit(vehicle)}>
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

      {editingVehicle && editForm && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <header className="modal-header">
              <div>
                <h4>Editar veículo</h4>
                <p className="muted">ID #{editingVehicle.id} - {editingVehicle.plate}</p>
              </div>
              <button type="button" className="modal-close" onClick={closeEdit}>
                Fechar
              </button>
            </header>

            <form className="modal-form" onSubmit={handleEditSubmit}>
              <label>
                Placa
                <input value={editForm.plate} onChange={handleEditChange('plate')} required />
              </label>
              <label>
                Marca
                <BrandSelect
                  value={editForm.brandId || null}
                  onChange={(value) => setEditForm(prev => prev ? { ...prev, brandId: value || 0 } : null)}
                />
              </label>
              <label>
                Modelo
                <ModelSelect
                  value={editForm.modelId || null}
                  onChange={(value) => setEditForm(prev => prev ? { ...prev, modelId: value || 0 } : null)}
                  brandId={editForm.brandId || null}
                />
              </label>
              <label>
                Ano
                <input
                  type="number"
                  value={editForm.year}
                  onChange={handleEditChange('year')}
                  min={1950}
                  max={new Date().getFullYear() + 1}
                  required
                />
              </label>
              <label>
                Motor
                <input
                  value={editForm.engine}
                  onChange={handleEditChange('engine')}
                  placeholder="1.6 16V"
                />
              </label>

              <footer className="modal-actions">
                <button type="submit" disabled={updateVehicleMutation.status === 'pending'}>
                  {updateVehicleMutation.status === 'pending' ? 'Salvando...' : 'Salvar alterações'}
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

      {historyVehicleId !== null && (
        <div className="side-panel-backdrop">
          <div className="side-panel">
            <header className="side-panel-header">
              <div>
                <h4>Histórico do veículo</h4>
                {historyTarget && <p className="muted">{historyTarget.plate} - {historyTarget.brand.name} {historyTarget.model.name}</p>}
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
