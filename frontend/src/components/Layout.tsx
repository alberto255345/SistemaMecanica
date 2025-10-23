import type { ReactNode } from 'react';
import { NavLink, Outlet } from 'react-router-dom';

interface LayoutProps {
  userName?: string | null;
  onLogout?: () => void;
}

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/cadastros', label: 'Cadastros' },
  { to: '/checkin', label: 'Recepção & Check-in' },
  { to: '/orcamentos', label: 'Orçamentos' },
  { to: '/operacoes', label: 'Ordens de Serviço' },
  { to: '/estoque', label: 'Estoque & Reservas' },
  { to: '/financeiro', label: 'Financeiro' },
  { to: '/configuracoes', label: 'Configurações' }
];

export function Layout({ userName, onLogout }: LayoutProps) {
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
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                >
                  {link.label}
                </NavLink>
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

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}

export function SectionContainer({
  id,
  title,
  actions,
  children
}: {
  id: string;
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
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
