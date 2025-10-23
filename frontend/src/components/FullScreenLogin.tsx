import { ChangeEvent, FormEvent, useState } from 'react';

interface FullScreenLoginProps {
  onLogin: (credentials: { username: string; password: string }) => void;
  isLoading?: boolean;
  errorMessage?: string | null;
  sessionMessage?: string | null;
  onClearSessionMessage?: () => void;
}

export function FullScreenLogin({
  onLogin,
  isLoading,
  errorMessage,
  sessionMessage,
  onClearSessionMessage
}: FullScreenLoginProps) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onClearSessionMessage?.();
    onLogin({ username, password });
  };

  const handleUsernameChange = (event: ChangeEvent<HTMLInputElement>) => {
    onClearSessionMessage?.();
    setUsername(event.target.value);
  };

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    onClearSessionMessage?.();
    setPassword(event.target.value);
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <header>
          <h1>Bem-vindo(a) à Oficina 360</h1>
          <p>Entre com seu usuário e senha para acessar os módulos.</p>
        </header>

        {(sessionMessage || errorMessage) && (
          <div className={`login-alert ${errorMessage ? 'error' : 'info'}`}>
            {errorMessage ?? sessionMessage}
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            Usuário
            <input value={username} onChange={handleUsernameChange} placeholder="Informe seu usuário" autoFocus />
          </label>

          <label>
            Senha
            <input type="password" value={password} onChange={handlePasswordChange} placeholder="Informe sua senha" />
          </label>

          <button type="submit" disabled={isLoading}>
            {isLoading ? 'Conectando...' : 'Entrar'}
          </button>
        </form>

        <footer>
          <small>As credenciais são validadas pelo serviço de autenticação (`/auth/login`).</small>
        </footer>
      </div>
    </div>
  );
}
