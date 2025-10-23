import { useProducts, useReservations } from '../api/hooks';
import { InventoryPanel } from '../components/InventoryPanel';
import { SectionContainer } from '../components/Layout';

export function InventoryPage() {
  const { data: products = [], isLoading: loadingProducts, isError: productsError } = useProducts(true);
  const { data: reservations = [], isLoading: loadingReservations, isError: reservationsError } = useReservations(true);

  return (
    <SectionContainer id="estoque" title="Estoque & Reservas">
      <InventoryPanel
        products={products}
        reservations={reservations}
        isLoadingProducts={loadingProducts}
        isLoadingReservations={loadingReservations}
        isErrorProducts={productsError}
        isErrorReservations={reservationsError}
      />
    </SectionContainer>
  );
}
