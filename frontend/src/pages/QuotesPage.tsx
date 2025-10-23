import { useEffect, useState } from 'react';

import {
  useCreateQuote,
  useLatestClients,
  useQuoteConversion,
  useQuotes,
  useQuoteStatusMutation,
  useVehicles
} from '../api/hooks';
import { QuotesSection } from '../components/QuotesSection';
import { SectionContainer } from '../components/Layout';

const resolveErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

export function QuotesPage() {
  const { data: clients = [], isLoading: loadingClients, isError: clientsError } = useLatestClients(true);
  const { data: vehicles = [], isLoading: loadingVehicles, isError: vehiclesError } = useVehicles(true);
  const { data: quotes = [], isLoading: loadingQuotes, isError: quotesError } = useQuotes(true);

  const createQuote = useCreateQuote();
  const quoteStatus = useQuoteStatusMutation();
  const quoteConversion = useQuoteConversion();

  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (quoteStatus.status === 'success') {
      setStatusMessage('Status atualizado com sucesso!');
      const timeout = setTimeout(() => setStatusMessage(null), 3000);
      return () => clearTimeout(timeout);
    }
    if (quoteStatus.status === 'error') {
      setStatusMessage(resolveErrorMessage(quoteStatus.error, 'Não foi possível atualizar o status.'));
      const timeout = setTimeout(() => setStatusMessage(null), 4000);
      return () => clearTimeout(timeout);
    }
    return undefined;
  }, [quoteStatus.status, quoteStatus.error]);

  useEffect(() => {
    if (quoteConversion.status === 'success') {
      setStatusMessage('OS gerada a partir do orçamento!');
      const timeout = setTimeout(() => setStatusMessage(null), 3000);
      return () => clearTimeout(timeout);
    }
    if (quoteConversion.status === 'error') {
      setStatusMessage(resolveErrorMessage(quoteConversion.error, 'Não foi possível gerar a OS.'));
      const timeout = setTimeout(() => setStatusMessage(null), 4000);
      return () => clearTimeout(timeout);
    }
    return undefined;
  }, [quoteConversion.status, quoteConversion.error]);

  return (
    <SectionContainer id="quotes" title="Comercial / Orçamentos" actions={statusMessage ? <span>{statusMessage}</span> : undefined}>
      <QuotesSection
        clients={clients}
        vehicles={vehicles}
        quotes={quotes}
        isLoading={loadingClients || loadingVehicles || loadingQuotes}
        isError={clientsError || vehiclesError || quotesError}
        onCreateQuote={(payload) => createQuote.mutate(payload)}
        createStatus={{
          isLoading: createQuote.status === 'pending',
          successMessage: createQuote.status === 'success' ? 'Orçamento criado com sucesso!' : undefined,
          errorMessage:
            createQuote.status === 'error'
              ? resolveErrorMessage(createQuote.error, 'Não foi possível criar o orçamento.')
              : undefined
        }}
        onUpdateStatus={(id, status) => quoteStatus.mutate({ id, status })}
        statusMutation={{ isLoading: quoteStatus.status === 'pending' }}
        onConvert={(id) => quoteConversion.mutate({ id })}
        convertMutation={{ isLoading: quoteConversion.status === 'pending' }}
      />
    </SectionContainer>
  );
}
