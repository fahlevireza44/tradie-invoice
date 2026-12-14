import type { ReactNode } from 'react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export interface NavItem {
  path: string;
  label: string;
}

interface AppShellProps {
  navItems: readonly NavItem[];
  currentPath: string;
  onNavigate: (path: string) => void;
  children: ReactNode;
}

export function AppShell({ navItems, currentPath, onNavigate, children }: AppShellProps) {
  const isOnline = useOnlineStatus();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <a
              href="#/"
              className="app-brand"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
            >
              Tradie Invoice
            </a>
            {!isOnline && (
              <span className="badge badge-danger" role="status">
                Offline
              </span>
            )}
          </div>
          <nav className="app-nav" aria-label="Main navigation">
            {navItems.map((item) => {
              const isCurrent = item.path === currentPath;
              return (
                <a
                  key={item.path}
                  href={`#${item.path}`}
                  className="app-nav-link"
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.path);
                  }}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="app-main" id="main-content">
        {children}
      </main>
    </div>
  );
}
