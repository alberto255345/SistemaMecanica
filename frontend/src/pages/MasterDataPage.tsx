import { useEffect, useState } from 'react';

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

type MasterDataTab = 'clients' | 'vehicles' | 'suppliers';

const TAB_CONFIG: Record<MasterDataTab, { hash: string; label: string }> = {
  clients: { hash: '#clientes', label: 'Clientes' },
  vehicles: { hash: '#veiculos', label: 'Veículos' },
  suppliers: { hash: '#fornecedores', label: 'Fornecedores' }
};

const hashToTab = (hash: string): MasterDataTab => {
  switch (hash?.toLowerCase()) {
    case '#veiculos':
      return 'vehicles';
    case '#fornecedores':
      return 'suppliers';
    case '#clientes':
    default:
      return 'clients';
  }
};

const resolveErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

export function MasterDataPage() {
  const { data: clients = [], isLoading: loadingClients, isError: clientsError } = useLatestClients(true);
  const { data: vehicles = [], isLoading: loadingVehicles, isError: vehiclesError } = useVehicles(true);
  const { data: suppliers = [], isLoading: loadingSuppliers, isError: suppliersError } = useSuppliers(true);

  const createClient = useCreateClient();
  const createVehicle = useCreateVehicle();
  const createSupplier = useCreateSupplier();

  const [activeTab, setActiveTab] = useState<MasterDataTab>('clients');

  useEffect(() => {
    const applyHash = () => {
      setActiveTab(hashToTab(window.location.hash));
    };

    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  const handleTabClick = (tab: MasterDataTab) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const targetHash = TAB_CONFIG[tab].hash;
    setActiveTab(tab);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  };

  return (
    <SectionContainer id="master-data" title="Cadastros">
      <nav className="tab-nav" aria-label="Cadastros">
        {(Object.keys(TAB_CONFIG) as MasterDataTab[]).map((tabKey) => {
          const cfg = TAB_CONFIG[tabKey];
          const isActive = activeTab === tabKey;
          return (
            <a
              key={tabKey}
              href={cfg.hash}
              className={`tab-button${isActive ? ' active' : ''}`}
              onClick={handleTabClick(tabKey)}
            >
              {cfg.label}
            </a>
          );
        })}
      </nav>

      <div className="tab-panel">
        {activeTab === 'clients' && (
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
        )}

        {activeTab === 'vehicles' && (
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
        )}

        {activeTab === 'suppliers' && (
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
        )}
      </div>
    </SectionContainer>
  );
}
