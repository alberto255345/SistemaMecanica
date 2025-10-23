export interface Client {
  id: number;
  name: string;
  phone?: string | null;
  document?: string | null;
  email?: string | null;
  createdAt: string;
}

export interface ServiceOrder {
  id: number;
  number: string;
  status:
    | 'open'
    | 'in_progress'
    | 'on_hold'
    | 'awaiting_parts'
    | 'awaiting_approval'
    | 'done'
    | 'delivered'
    | 'canceled';
  openedAt: string;
  closedAt?: string | null;
  totals?: {
    services?: number;
    parts?: number;
    total?: number;
  };
  client: Client;
  vehicle: {
    id: number;
    plate: string;
    brand: string;
    model: string;
    year: number;
  };
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  unit: string;
  price: number;
  stock: number;
  minStock?: number | null;
}

export interface Reservation {
  id: number;
  productId: number;
  quantity: number;
  status: 'active' | 'allocated' | 'released' | 'canceled';
  reference?: string | null;
  referenceType?: string | null;
}

export interface AccountReceivable {
  id: number;
  clientName: string;
  serviceOrderNumber?: string | null;
  dueDate: string;
  amount: number;
  status: 'open' | 'partial' | 'received' | 'canceled';
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface CreateClientPayload {
  name: string;
  phone?: string;
  document?: string;
  email?: string;
}
