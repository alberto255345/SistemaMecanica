import {
  useCheckins,
  useCreateCheckin,
  useLatestClients,
  useServiceOrders,
  useVehicles
} from '../api/hooks';
import { SectionContainer } from '../components/Layout';
import { CheckinSection } from '../components/CheckinSection';

const resolveErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

export function CheckinPage() {
  const { data: clients = [], isLoading: loadingClients, isError: clientsError } = useLatestClients(true);
  const { data: vehicles = [], isLoading: loadingVehicles, isError: vehiclesError } = useVehicles(true);
  const { data: serviceOrders = [], isLoading: loadingOrders, isError: ordersError } = useServiceOrders(true);
  const { data: checkins = [], isLoading: loadingCheckins, isError: checkinsError } = useCheckins(true);

  const createCheckin = useCreateCheckin();

  return (
    <SectionContainer id="checkin" title="Recepção & Check-in">
      <CheckinSection
        clients={clients}
        vehicles={vehicles}
        serviceOrders={serviceOrders}
        checkins={checkins}
        isLoading={loadingClients || loadingVehicles || loadingOrders || loadingCheckins}
        isError={clientsError || vehiclesError || ordersError || checkinsError}
        onCreateCheckin={(payload) => createCheckin.mutateAsync(payload)}
        createStatus={{
          isLoading: createCheckin.status === 'pending',
          successMessage: createCheckin.status === 'success' ? 'Check-in registrado com sucesso!' : undefined,
          errorMessage:
            createCheckin.status === 'error'
              ? resolveErrorMessage(createCheckin.error, 'Não foi possível registrar o check-in.')
              : undefined
        }}
      />
    </SectionContainer>
  );
}
