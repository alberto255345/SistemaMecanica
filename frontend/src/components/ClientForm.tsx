import { FormEvent, useState } from 'react';

import type { CreateClientPayload } from '../types';

interface ClientFormProps {
  onSubmit: (payload: CreateClientPayload) => void;
  isLoading?: boolean;
  feedback?: { type: 'success' | 'error'; message: string } | null;
  disabled?: boolean;
}

const initialState: CreateClientPayload = {
  name: '',
  phone: '',
  document: '',
  email: ''
};

export function ClientForm({ onSubmit, isLoading, feedback, disabled }: ClientFormProps) {
  const [form, setForm] = useState<CreateClientPayload>(initialState);

  const handleChange = (field: keyof CreateClientPayload) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
    };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    if (disabled) return;
    onSubmit(form);
    setForm(initialState);
  };

  return (
    <form className="client-form" onSubmit={handleSubmit}>
      <h3>Cadastrar novo cliente</h3>
      <div className="form-grid" aria-disabled={disabled}>
        <label>
          Nome *
          <input
            value={form.name}
            onChange={handleChange('name')}
            placeholder="Nome completo"
            required
            disabled={disabled}
          />
        </label>
        <label>
          Telefone
          <input value={form.phone} onChange={handleChange('phone')} placeholder="(00) 00000-0000" disabled={disabled} />
        </label>
        <label>
          Documento
          <input value={form.document} onChange={handleChange('document')} placeholder="CPF ou CNPJ" disabled={disabled} />
        </label>
        <label>
          E-mail
          <input
            type="email"
            value={form.email}
            onChange={handleChange('email')}
            placeholder="cliente@email.com"
            disabled={disabled}
          />
        </label>
      </div>
      <button type="submit" disabled={isLoading || disabled}>
        {isLoading ? 'Salvando...' : 'Criar cliente'}
      </button>
      {feedback && <p className={`form-feedback ${feedback.type}`}>{feedback.message}</p>}
    </form>
  );
}
