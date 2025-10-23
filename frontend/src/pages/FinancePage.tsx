import { useReceivables } from '../api/hooks';
import { FinanceTable } from '../components/FinanceTable';
import { SectionContainer } from '../components/Layout';

export function FinancePage() {
  const {
    data: receivables = [],
    isLoading: loadingReceivables,
    isError: receivablesError
  } = useReceivables(true);

  return (
    <SectionContainer id="financeiro" title="Financeiro — Contas a Receber">
      <FinanceTable data={receivables} isLoading={loadingReceivables} isError={receivablesError} />
    </SectionContainer>
  );
}
