import type { Product, Reservation } from '../types';
import { LoadingState } from './LoadingState';

interface InventoryPanelProps {
  products: Product[];
  reservations: Reservation[];
  isLoadingProducts: boolean;
  isLoadingReservations: boolean;
  isErrorProducts: boolean;
  isErrorReservations: boolean;
}

const statusLabel: Record<Reservation['status'], string> = {
  active: 'Ativa',
  allocated: 'Convertida',
  released: 'Liberada',
  canceled: 'Cancelada'
};

export function InventoryPanel({
  products,
  reservations,
  isLoadingProducts,
  isLoadingReservations,
  isErrorProducts,
  isErrorReservations
}: InventoryPanelProps) {
  return (
    <div className="split" id="inventory">
      <LoadingState isLoading={isLoadingProducts} isError={isErrorProducts}>
        <div>
          <h3 className="section-title">Estoque atual</h3>
          <div className="inventory-grid">
            {products.slice(0, 6).map((product) => {
              const statusClass = product.minStock && product.stock < product.minStock ? 'low' : 'ok';
              return (
                <div className="inventory-item" key={product.id}>
                  <div>
                    <strong>{product.name}</strong>
                    <div className="muted">{product.sku}</div>
                  </div>
                  <span className={`stock ${statusClass}`}>
                    {product.stock} {product.unit}
                  </span>
                  <span>{product.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                </div>
              );
            })}
          </div>
        </div>
      </LoadingState>

      <LoadingState isLoading={isLoadingReservations} isError={isErrorReservations}>
        <div>
          <h3 className="section-title">Reservas recentes</h3>
          <div className="timeline">
            {reservations.slice(0, 5).map((reservation) => (
              <div className="timeline-item" key={reservation.id}>
                <span>Status: {statusLabel[reservation.status]}</span>
                <strong>{reservation.quantity} itens</strong>
                <span>
                  Referência: {reservation.referenceType ?? 'OS'} {reservation.reference ?? '--'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </LoadingState>
    </div>
  );
}
