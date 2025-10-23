export interface Client {
  id: number;
  name: string;
  phone?: string | null;
  document?: string | null;
  email?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ClientHistoryEntry {
  id: number;
  action: string;
  payload: {
    before?: Client;
    after?: Client;
    [key: string]: unknown;
  };
  createdAt: string;
}

export interface Brand {
  id: number;
  name: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Model {
  id: number;
  name: string;
  brand: Brand;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Vehicle {
  id: number;
  clientId: number;
  plate: string;
  brand: Brand;
  model: Model;
  year: number;
  engine?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VehicleHistoryEntry {
  id: number;
  action: string;
  payload: {
    before?: Vehicle;
    after?: Vehicle;
    [key: string]: unknown;
  };
  createdAt: string;
}

export interface Supplier {
  id: number;
  name: string;
  doc: string;
  email?: string | null;
  phone?: string | null;
  address?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface SupplierHistoryEntry {
  id: number;
  action: string;
  payload: {
    before?: Supplier;
    after?: Supplier;
    [key: string]: unknown;
  };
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
    discount?: number;
    total?: number;
  } | null;
  billing?: Record<string, unknown> | null;
  attachments?: Array<Record<string, unknown>> | null;
  client: Client;
  vehicle: {
    id: number;
    plate: string;
    brand: Brand;
    model: Model;
    year: number;
  };
  items?: QuoteItem[];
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

export interface CreateProductPayload {
  sku: string;
  name: string;
  unit: string;
  price: number;
  stock?: number;
  minStock?: number | null;
}

export interface Reservation {
  id: number;
  productId: number;
  product: {
    id: number;
    name: string;
    sku: string;
    unit: string;
  };
  quantity: number;
  status: 'active' | 'allocated' | 'released' | 'canceled';
  reference?: string | null;
  referenceType?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryMovement {
  id: number;
  productId: number;
  product: {
    id: number;
    name: string;
    sku: string;
    unit: string;
  };
  type: 'in' | 'out' | 'adjust';
  reason: string;
  quantity: number;
  unitPrice?: number | null;
  reference?: string | null;
  movedAt: string;
}

export interface RecordInventoryMovementPayload {
  productId: number;
  type: 'in' | 'out' | 'adjust';
  reason: 'purchase' | 'sale' | 'os' | 'return' | 'loss' | 'audit' | 'other';
  quantity: number;
  unitPrice?: number | null;
  reference?: string | null;
}

export interface AccountReceivable {
  id: number;
  clientName: string;
  serviceOrderNumber?: string | null;
  dueDate: string;
  amount: number;
  status: 'open' | 'partial' | 'received' | 'canceled';
}

export interface CheckinChecklistItem {
  key: string;
  value: string | number;
  ok?: boolean;
  obs?: string | null;
}

export interface CheckinDamage {
  description?: string;
  area?: string;
  severity?: string;
  [key: string]: unknown;
}

export interface CheckinPhoto {
  url: string;
  originalName?: string;
  mimeType?: string;
  label?: string | null;
  storedAt?: string;
}

export interface CheckinHistoryEntry {
  id: number;
  action: string;
  payload: {
    before?: Checkin;
    after?: Checkin;
    photo?: CheckinPhoto;
    [key: string]: unknown;
  };
  createdAt: string;
}

export interface Checkin {
  id: number;
  clientId: number;
  vehicleId: number;
  serviceOrderId?: number | null;
  arrivedAt: string;
  checklist?: CheckinChecklistItem[] | null;
  notes?: string | null;
  damages?: CheckinDamage[] | null;
  photos?: CheckinPhoto[] | null;
  createdAt: string;
  updatedAt: string;
}

export interface QuoteItem {
  type: 'service' | 'part';
  description: string;
  qty: number;
  unitPrice: number;
  approved?: boolean;
  refId?: string | null;
  origin?: 'quote' | 'manual';
  taxes?: Record<string, unknown> | null;
  obs?: string | null;
}

export interface QuoteTotals {
  subtotal?: number;
  discount?: number;
  total?: number;
}

export interface Quote {
  id: number;
  number: string;
  status: 'draft' | 'sent' | 'partially_approved' | 'approved' | 'rejected' | 'expired';
  validityAt?: string | null;
  items: QuoteItem[];
  totals?: QuoteTotals | null;
  approvedAt?: string | null;
  notes?: string | null;
  serviceOrderId?: number | null;
  client: Client;
  vehicle: Vehicle;
  createdAt: string;
  updatedAt: string;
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

export interface CreateVehiclePayload {
  clientId: number;
  plate: string;
  brandId: number;
  modelId: number;
  year: number;
  engine?: string;
}

export interface UpdateVehiclePayload {
  plate?: string;
  brandId?: number;
  modelId?: number;
  year?: number;
  engine?: string | null;
}

export interface CreateSupplierPayload {
  name: string;
  doc: string;
  email?: string;
  phone?: string;
  address?: Record<string, unknown>;
}

export interface UpdateSupplierPayload {
  name?: string;
  doc?: string;
  email?: string | null;
  phone?: string | null;
  address?: Record<string, unknown> | null;
}

export interface UpdateClientPayload {
  name?: string;
  document?: string | null;
  phone?: string | null;
  email?: string | null;
}

export interface CreateCheckinPayload {
  clientId: number;
  vehicleId: number;
  serviceOrderId?: number | null;
  arrivedAt?: string;
  checklist?: CheckinChecklistItem[] | null;
  notes?: string | null;
  damages?: CheckinDamage[] | null;
  photos?: CheckinPhoto[] | null;
}

export interface UpdateCheckinPayload {
  arrivedAt?: string;
  checklist?: CheckinChecklistItem[] | null;
  notes?: string | null;
  damages?: CheckinDamage[] | null;
  serviceOrderId?: number | null;
}

export interface CreateQuotePayload {
  clientId: number;
  vehicleId: number;
  validityAt?: string;
  items: QuoteItem[];
  totals?: QuoteTotals;
  notes?: string;
  number?: string;
}

export interface CreateBrandPayload {
  name: string;
  active?: boolean;
}

export interface UpdateBrandPayload {
  name?: string;
  active?: boolean;
}

export interface CreateModelPayload {
  name: string;
  brandId: number;
  active?: boolean;
}

export interface UpdateModelPayload {
  name?: string;
  brandId?: number;
  active?: boolean;
}
