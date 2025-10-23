import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';

import type {
  Checkin,
  CheckinChecklistItem,
  CheckinDamage,
  CheckinHistoryEntry,
  Client,
  CreateCheckinPayload,
  UpdateCheckinPayload,
  ServiceOrder,
  Vehicle
} from '../types';
import { LoadingState } from './LoadingState';
import { useCheckinHistory, useUpdateCheckin, useUploadCheckinPhoto } from '../api/hooks';

interface CheckinSectionProps {
  clients: Client[];
  vehicles: Vehicle[];
  serviceOrders: ServiceOrder[];
  checkins: Checkin[];
  isLoading: boolean;
  isError: boolean;
  onCreateCheckin: (payload: CreateCheckinPayload) => Promise<Checkin>;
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
  files: FileList | null;
}

interface CheckinEditFormState {
  arrivedAt: string;
  serviceOrderId?: number;
  kilometers: string;
  fuelLevel: string;
  notes: string;
  damages: string;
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
  files: null
});

const splitLines = (value: string): string[] =>
  value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

const resolveErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

const getChecklistValue = (
  items: CheckinChecklistItem[] | null | undefined,
  key: string
): string | undefined => {
  if (!items) {
    return undefined;
  }
  const lowered = key.toLowerCase();
  const entry = items.find((item) => item.key.toLowerCase() === lowered);
  if (!entry) {
    return undefined;
  }
  const { value } = entry;
  if (value === null || value === undefined) {
    return undefined;
  }
  return typeof value === 'string' ? value : String(value);
};

const damagesToMultiline = (damages?: CheckinDamage[] | null) =>
  damages?.map((damage) => damage.description).filter(Boolean).join('\n') ?? '';

const damagesToArray = (damages?: CheckinDamage[] | null) =>
  damages?.map((damage) => damage.description).filter(Boolean) ?? [];

const formatHistoryAction = (action: string): string => {
  switch (action) {
    case 'create':
      return 'Criação';
    case 'update':
      return 'Atualização';
    case 'photo_upload':
      return 'Foto adicionada';
    default:
      return action;
  }
};

const buildHistoryDetails = (entry: CheckinHistoryEntry): string[] => {
  if (entry.action === 'photo_upload' && entry.payload.photo) {
    const photo = entry.payload.photo;
    const label = photo.label || photo.originalName || 'Foto enviada';
    return [`Foto anexada (${label})`];
  }

  if (entry.action === 'create') {
    return ['Check-in registrado'];
  }

  if (entry.action === 'update' && entry.payload.before && entry.payload.after) {
    const before = entry.payload.before;
    const after = entry.payload.after;
    const changes: string[] = [];

    if (before.arrivedAt !== after.arrivedAt) {
      changes.push(`Chegada ajustada para ${new Date(after.arrivedAt).toLocaleString('pt-BR')}`);
    }

    const beforeService = before.serviceOrderId ?? null;
    const afterService = after.serviceOrderId ?? null;
    if (beforeService !== afterService) {
      changes.push(
        afterService ? `OS vinculada (#${afterService})` : 'Vínculo com OS removido'
      );
    }

    const beforeKm = getChecklistValue(before.checklist, 'quilometragem');
    const afterKm = getChecklistValue(after.checklist, 'quilometragem');
    if (beforeKm !== afterKm) {
      changes.push(`Quilometragem: ${afterKm ?? 'não informada'}`);
    }

    const beforeFuel = getChecklistValue(before.checklist, 'combustivel');
    const afterFuel = getChecklistValue(after.checklist, 'combustivel');
    if (beforeFuel !== afterFuel) {
      changes.push(`Combustível: ${afterFuel ?? 'não informado'}`);
    }

    const beforeDamages = damagesToArray(before.damages);
    const afterDamages = damagesToArray(after.damages);
    if (beforeDamages.join(' | ') !== afterDamages.join(' | ')) {
      changes.push(
        afterDamages.length ? `Danos atualizados: ${afterDamages.join(', ')}` : 'Sem danos registrados'
      );
    }

    if ((before.notes ?? '').trim() !== (after.notes ?? '').trim()) {
      const notePreview = after.notes ? after.notes.slice(0, 80) : 'sem observações';
      changes.push(
        after.notes
          ? `Observações atualizadas (${notePreview}${after.notes.length > 80 ? '…' : ''})`
          : 'Observações removidas'
      );
    }

    return changes.length ? changes : ['Atualização registrada'];
  }

  return ['Atualização registrada'];
};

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
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [editingCheckin, setEditingCheckin] = useState<Checkin | null>(null);
  const [editForm, setEditForm] = useState<CheckinEditFormState | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [editFeedback, setEditFeedback] = useState<string | null>(null);
  const [historyCheckinId, setHistoryCheckinId] = useState<number | null>(null);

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

  const editOrderOptions = useMemo(() => {
    if (!editingCheckin) {
      return openOrders;
    }

    if (!editingCheckin.serviceOrderId) {
      return openOrders;
    }

    const existing = serviceOrders.find((order) => order.id === editingCheckin.serviceOrderId);
    if (!existing) {
      return openOrders;
    }

    const alreadyListed = openOrders.some((order) => order.id === existing.id);
    return alreadyListed ? openOrders : [...openOrders, existing];
  }, [openOrders, serviceOrders, editingCheckin]);

  const uploadPhotoMutation = useUploadCheckinPhoto();
  const updateCheckinMutation = useUpdateCheckin();
  const historyQuery = useCheckinHistory(historyCheckinId ?? undefined, historyCheckinId !== null);
  const historyEntries = historyQuery.data ?? [];
  const historyError = historyQuery.error;
  const historyLoading = historyQuery.isLoading;
  const historyTarget = historyCheckinId ? checkins.find((item) => item.id === historyCheckinId) : undefined;

  useEffect(() => {
    if (editFeedback) {
      const timeout = window.setTimeout(() => setEditFeedback(null), 5000);
      return () => window.clearTimeout(timeout);
    }
    return undefined;
  }, [editFeedback]);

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

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, files: event.target.files }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.clientId || !form.vehicleId) {
      return;
    }

    setSubmissionError(null);
    uploadPhotoMutation.reset();

    const checklist: CheckinChecklistItem[] = [];
    if (form.kilometers) {
      checklist.push({ key: 'quilometragem', value: Number(form.kilometers) });
    }
    if (form.fuelLevel) {
      checklist.push({ key: 'combustivel', value: form.fuelLevel });
    }

    const damageItems: CheckinDamage[] = splitLines(form.damages).map((description) => ({ description }));

    const payload: CreateCheckinPayload = {
      clientId: form.clientId,
      vehicleId: form.vehicleId,
      arrivedAt: new Date(form.arrivedAt).toISOString(),
      notes: form.notes || undefined,
      checklist: checklist.length ? checklist : undefined,
      damages: damageItems.length ? damageItems : undefined,
      serviceOrderId: form.serviceOrderId
    };

    try {
      const created = await onCreateCheckin(payload);

      if (form.files && created?.id) {
        const filesArray = Array.from(form.files);
        await Promise.all(
          filesArray.map((file) => uploadPhotoMutation.mutateAsync({ id: created.id, file }))
        );
      }

      setForm((prev) => ({ ...initialFormState(), clientId: prev.clientId, vehicleId: prev.vehicleId }));
      setFileInputKey((prev) => prev + 1);
    } catch (error) {
      setSubmissionError(resolveErrorMessage(error, 'Não foi possível registrar o check-in.'));
    }
  };

  const handleViewPhoto = async (url: string) => {
    setDownloadError(null);
    try {
      const token = localStorage.getItem('sistema-oficina-token');
      const response = await fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined
      });

      if (!response.ok) {
        throw new Error('Falha ao carregar a imagem');
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const win = window.open(blobUrl, '_blank');
      if (win) {
        win.opener = null;
      }
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 10_000);
    } catch (error) {
      setDownloadError(resolveErrorMessage(error, 'Não foi possível abrir a foto.'));
    }
  };

  const openHistory = (checkinId: number) => {
    setHistoryCheckinId(checkinId);
  };

  const closeHistory = () => {
    setHistoryCheckinId(null);
  };

  const beginEdit = (checkin: Checkin) => {
    const arrivedAtValue = checkin.arrivedAt
      ? new Date(checkin.arrivedAt).toISOString().slice(0, 16)
      : new Date().toISOString().slice(0, 16);
    setEditingCheckin(checkin);
    setEditForm({
      arrivedAt: arrivedAtValue,
      serviceOrderId: checkin.serviceOrderId ?? undefined,
      kilometers: getChecklistValue(checkin.checklist, 'quilometragem') ?? '',
      fuelLevel: getChecklistValue(checkin.checklist, 'combustivel') ?? '',
      notes: checkin.notes ?? '',
      damages: damagesToMultiline(checkin.damages)
    });
    setEditError(null);
    updateCheckinMutation.reset();
  };

  const closeEdit = () => {
    setEditingCheckin(null);
    setEditForm(null);
    setEditError(null);
    updateCheckinMutation.reset();
  };

  const handleEditInput =
    (field: Exclude<keyof CheckinEditFormState, 'serviceOrderId'>) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (!editForm) {
        return;
      }
      const value = event.target.value;
      setEditForm({ ...editForm, [field]: value });
    };

  const handleEditServiceOrder = (event: ChangeEvent<HTMLSelectElement>) => {
    if (!editForm) {
      return;
    }
    const value = event.target.value ? Number(event.target.value) : undefined;
    setEditForm({ ...editForm, serviceOrderId: value });
  };

  const handleEditSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!editingCheckin || !editForm) {
      return;
    }

    setEditError(null);

    const checklist: CheckinChecklistItem[] = [];
    if (editForm.kilometers.trim()) {
      const parsed = Number(editForm.kilometers);
      if (!Number.isNaN(parsed)) {
        checklist.push({ key: 'quilometragem', value: parsed });
      }
    }
    if (editForm.fuelLevel.trim()) {
      checklist.push({ key: 'combustivel', value: editForm.fuelLevel.trim() });
    }

    const damageItems: CheckinDamage[] = splitLines(editForm.damages).map((description) => ({
      description
    }));

    const arrivedAtIso = editForm.arrivedAt
      ? new Date(editForm.arrivedAt).toISOString()
      : editingCheckin.arrivedAt;

    const payload: UpdateCheckinPayload = {
      arrivedAt: arrivedAtIso,
      checklist: checklist.length ? checklist : null,
      notes: editForm.notes.trim() ? editForm.notes.trim() : null,
      damages: damageItems.length ? damageItems : null,
      serviceOrderId: editForm.serviceOrderId ?? null
    };

    try {
      await updateCheckinMutation.mutateAsync({ id: editingCheckin.id, payload });
      setEditFeedback('Check-in atualizado com sucesso!');
      closeEdit();
    } catch (error) {
      setEditError(resolveErrorMessage(error, 'Não foi possível atualizar o check-in.'));
    }
  };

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
              <option value="">{form.clientId ? 'Selecione...' : 'Escolha o cliente'}</option>
              {availableVehicles.map((vehicle) => (
                <option value={vehicle.id} key={vehicle.id}>
                  {vehicle.plate} — {vehicle.brand.name} {vehicle.model.name}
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
          Fotos (envie uma ou mais imagens)
          <input key={fileInputKey} type="file" multiple accept="image/*" onChange={handleFileChange} />
        </label>

        <button
          type="submit"
          disabled={
            createStatus.isLoading || uploadPhotoMutation.status === 'pending' || !form.clientId || !form.vehicleId
          }
        >
          {createStatus.isLoading || uploadPhotoMutation.status === 'pending'
            ? 'Registrando...'
            : 'Registrar chegada'}
        </button>
        {submissionError && <p className="form-feedback error">{submissionError}</p>}
        {createStatus.successMessage && <p className="form-feedback success">{createStatus.successMessage}</p>}
        {createStatus.errorMessage && <p className="form-feedback error">{createStatus.errorMessage}</p>}
        {uploadPhotoMutation.status === 'error' && (
          <p className="form-feedback error">{resolveErrorMessage(uploadPhotoMutation.error, 'Não foi possível enviar uma das fotos.')}</p>
        )}
        {downloadError && <p className="form-feedback error">{downloadError}</p>}
      </form>

      <LoadingState isLoading={isLoading} isError={isError}>
        <div className="table-wrapper">
          {editFeedback && <p className="form-feedback success">{editFeedback}</p>}
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Veículo</th>
                <th>Data</th>
                <th>Checklist</th>
                <th>Fotos</th>
                <th>Ações</th>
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
                  <td>
                    {checkin.photos && checkin.photos.length > 0
                      ? checkin.photos.map((photo, index) => (
                          <button
                            type="button"
                            key={`${checkin.id}-${index}`}
                            className="link-button"
                            onClick={() => handleViewPhoto(photo.url)}
                          >
                            {photo.label || photo.originalName || `Foto ${index + 1}`}
                          </button>
                        ))
                      : '--'}
                  </td>
                  <td>
                    <div className="table-actions">
                      <button type="button" className="link-button" onClick={() => openHistory(checkin.id)}>
                        Histórico
                      </button>
                      <button type="button" className="link-button" onClick={() => beginEdit(checkin)}>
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

      {editingCheckin && editForm && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <header className="modal-header">
              <div>
                <h4>Editar check-in</h4>
                <p className="muted">
                  {clients.find((client) => client.id === editingCheckin.clientId)?.name ?? 'Cliente'} —{' '}
                  {vehicles.find((vehicle) => vehicle.id === editingCheckin.vehicleId)?.plate ?? 'Veículo'}
                </p>
              </div>
              <button type="button" className="modal-close" onClick={closeEdit}>
                Fechar
              </button>
            </header>
            <form className="modal-form" onSubmit={handleEditSubmit}>
              <label>
                Data/Hora de chegada
                <input
                  type="datetime-local"
                  value={editForm.arrivedAt}
                  onChange={handleEditInput('arrivedAt')}
                  required
                />
              </label>
              <label>
                Ordem de serviço vinculada
                <select value={editForm.serviceOrderId ?? ''} onChange={handleEditServiceOrder}>
                  <option value="">Sem vínculo</option>
                  {editOrderOptions.map((order) => (
                    <option value={order.id} key={order.id}>
                      {order.number}
                    </option>
                  ))}
                </select>
              </label>
              <div className="modal-grid">
                <label>
                  Quilometragem
                  <input
                    type="number"
                    value={editForm.kilometers}
                    onChange={handleEditInput('kilometers')}
                    placeholder="Quilometragem atual"
                    min={0}
                  />
                </label>
                <label>
                  Combustível
                  <input
                    value={editForm.fuelLevel}
                    onChange={handleEditInput('fuelLevel')}
                    placeholder="Ex.: 1/2 tanque"
                  />
                </label>
              </div>
              <label>
                Observações
                <textarea rows={3} value={editForm.notes} onChange={handleEditInput('notes')} placeholder="Notas..." />
              </label>
              <label>
                Danos (um por linha)
                <textarea
                  rows={3}
                  value={editForm.damages}
                  onChange={handleEditInput('damages')}
                  placeholder="Descreva os danos observados"
                />
              </label>
              <footer className="modal-actions">
                <button
                  type="submit"
                  disabled={updateCheckinMutation.status === 'pending'}
                >
                  {updateCheckinMutation.status === 'pending' ? 'Salvando...' : 'Salvar alterações'}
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

      {historyCheckinId !== null && (
        <div className="side-panel-backdrop">
          <div className="side-panel">
            <header className="side-panel-header">
              <div>
                <h4>Histórico de alterações</h4>
                {historyTarget && (
                  <p className="muted">
                    {clients.find((client) => client.id === historyTarget.clientId)?.name ?? 'Cliente'} —{' '}
                    {vehicles.find((vehicle) => vehicle.id === historyTarget.vehicleId)?.plate ?? 'Veículo'}
                  </p>
                )}
              </div>
              <button type="button" className="modal-close" onClick={closeHistory}>
                Fechar
              </button>
            </header>
            <div className="side-panel-body">
              {historyLoading && <p>Carregando histórico...</p>}
              {historyError && (
                <p className="form-feedback error">
                  {resolveErrorMessage(historyError, 'Não foi possível carregar o histórico.')}
                </p>
              )}
              {!historyLoading && !historyError && (
                <ul className="history-list">
                  {historyEntries.length === 0 ? (
                    <li className="muted">Nenhuma alteração registrada ainda.</li>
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
