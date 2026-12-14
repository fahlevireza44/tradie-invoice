import { AppShell } from '../components/layout/AppShell';
import { BusinessProfilePage } from '../features/business-profile/BusinessProfilePage';
import { ClientsPage } from '../features/clients/ClientsPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { InvoicesPage } from '../features/invoices/InvoicesPage';
import { QuotesPage } from '../features/quotes/QuotesPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { NAV_ITEMS, useHashRoute } from './routes';

export function App() {
  const [path, navigate] = useHashRoute();

  return (
    <AppShell navItems={NAV_ITEMS} currentPath={path} onNavigate={navigate}>
      {path === '/invoices' ? (
        <InvoicesPage />
      ) : path === '/quotes' ? (
        <QuotesPage onNavigate={navigate} />
      ) : path === '/clients' ? (
        <ClientsPage />
      ) : path === '/business-profile' ? (
        <BusinessProfilePage />
      ) : path === '/settings' ? (
        <SettingsPage />
      ) : (
        <DashboardPage onNavigate={navigate} />
      )}
    </AppShell>
  );
}
