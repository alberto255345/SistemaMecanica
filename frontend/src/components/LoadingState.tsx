interface LoadingStateProps {
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  children: React.ReactNode;
}

export function LoadingState({ isLoading, isError, errorMessage, children }: LoadingStateProps) {
  if (isLoading) {
    return <div className="loading">Carregando dados...</div>;
  }

  if (isError) {
    return <div className="error">Não foi possível carregar. {errorMessage ?? 'Verifique o token.'}</div>;
  }

  return <>{children}</>;
}
