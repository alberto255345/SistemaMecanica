import type { PropsWithChildren } from 'react';

interface LayoutProps {
  userName?: string | null;
  onNavigate?: (anchor: string) => void;
  onLogout?: () => void;
}

const links = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'master-data', label: 'Cadastros' },
  { id: 'checkin', label: 'Check-in' },
  { id: 'quotes', label: 'Orçamentos' },
  { id: 'orders', label: 'Ordens' },
  { id: 'inventory', label: 'Estoque' },
  { id: 'finance', label: 'Financeiro' }
];

export function Layout({ userName, onNavigate, onLogout, children }: PropsWithChildren<LayoutProps>) {
  return (
    <div className="layout">
      <aside className="sidebar">
        <h1>
          <span>🛠️</span> Oficina 360
        </h1>
        <p className="sidebar-subtitle">Painel integrado dos microserviços</p>
        <nav>
          <ul>
            {links.map((link) => (
              <li key={link.id}>
                <button type="button" onClick={() => onNavigate?.(link.id)}>
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        {userName && (
          <div className="sidebar-user">
            <span>Bem-vindo,</span>
            <strong>{userName}</strong>
            <button type="button" className="logout" onClick={() => onLogout?.()}>
              Sair
            </button>
          </div>
        )}
      </aside>

      <main className="content">{children}</main>
    </div>
  );
}

export function SectionContainer({ id, title, actions, children }: PropsWithChildren<{ id: string; title: string; actions?: React.ReactNode }>) {
  return (
    <section className="card" id={id}>
      <header className="card-header">
        <h2>{title}</h2>
        {actions && <div className="card-actions">{actions}</div>}
      </header>
      {children}
    </section>
  );
}
