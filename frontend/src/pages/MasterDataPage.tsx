import { useMemo } from 'react';

import {
  useCreateClient,
  useCreateSupplier,
  useCreateVehicle,
  useLatestClients,
  useSuppliers,
  useVehicles
} from '../api/hooks';
import { ClientsSection } from '../components/ClientsSection';
import { VehiclesSection } from '../components/VehiclesSection';
import { SuppliersSection } from '../components/SuppliersSection';
import { SectionContainer } from '../components/Layout';

const resolveErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

export function MasterDataPage() {
  const { data: clients = [], isLoading: loadingClients, isError: clientsError } = useLatestClients(true);
  const { data: vehicles = [], isLoading: loadingVehicles, isError: vehiclesError } = useVehicles(true);
  const { data: suppliers = [], isLoading: loadingSuppliers, isError: suppliersError } = useSuppliers(true);

  const createClient = useCreateClient();
  const createVehicle = useCreateVehicle();
  const createSupplier = useCreateSupplier();

  return (
    <SectionContainer id="master-data" title="Cadastros">
      <div className="master-data-grid">
        <div className="master-data-grid-two">
          <ClientsSection
            clients={clients}
            isLoading={loadingClients}
            isError={clientsError}
            onCreateClient={(payload) => createClient.mutate(payload)}
            createStatus={{
              isLoading: createClient.status === 'pending',
              successMessage: createClient.status === 'success' ? 'Cliente cadastrado com sucesso!' : undefined,
              errorMessage:
                createClient.status === 'error'
                  ? resolveErrorMessage(createClient.error, 'Não foi possível cadastrar o cliente.')
                  : undefined
            }}
          />

          <VehiclesSection
            clients={clients}
            vehicles={vehicles}
            isLoading={loadingVehicles}
            isError={vehiclesError}
            onCreateVehicle={(payload) => createVehicle.mutate(payload)}
            createStatus={{
              isLoading: createVehicle.status === 'pending',
              successMessage: createVehicle.status === 'success' ? 'Veículo cadastrado com sucesso!' : undefined,
              errorMessage:
                createVehicle.status === 'error'
                  ? resolveErrorMessage(createVehicle.error, 'Não foi possível cadastrar o veículo.')
                  : undefined
            }}
          />
        </div>

        <SuppliersSection
          suppliers={suppliers}
          isLoading={loadingSuppliers}
          isError={suppliersError}
          onCreateSupplier={(payload) => createSupplier.mutate(payload)}
          createStatus={{
            isLoading: createSupplier.status === 'pending',
            successMessage: createSupplier.status === 'success' ? 'Fornecedor cadastrado com sucesso!' : undefined,
            errorMessage:
              createSupplier.status === 'error'
                ? resolveErrorMessage(createSupplier.error, 'Não foi possível cadastrar o fornecedor.')
                : undefined
          }}
        />
      </div>
    </SectionContainer>
  );
}
