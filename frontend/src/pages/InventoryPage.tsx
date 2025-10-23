import { useProducts, useReservations, useInventoryMovements } from '../api/hooks';
import { InventoryPanel } from '../components/InventoryPanel';
import { SectionContainer } from '../components/Layout';

export function InventoryPage() {
  const { data: products = [], isLoading: loadingProducts, isError: productsError } = useProducts(true);
  const { data: reservations = [], isLoading: loadingReservations, isError: reservationsError } = useReservations(true);
  const {
    data: movements = [],
    isLoading: loadingMovements,
    isError: movementsError
  } = useInventoryMovements(true);

  return (
    <SectionContainer id="estoque" title="Estoque & Reservas">
      <InventoryPanel
        products={products}
        reservations={reservations}
        movements={movements}
        isLoadingProducts={loadingProducts}
        isLoadingReservations={loadingReservations}
        isLoadingMovements={loadingMovements}
        isErrorProducts={productsError}
        isErrorReservations={reservationsError}
        isErrorMovements={movementsError}
      />
    </SectionContainer>
  );
}
