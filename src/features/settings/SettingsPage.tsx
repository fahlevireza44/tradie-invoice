import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { DataBackup } from './components/DataBackup';

export function SettingsPage() {
  const isOnline = useOnlineStatus();

  return (
    <section aria-labelledby="settings-heading" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 id="settings-heading" style={{ margin: 0 }}>
          Settings
        </h1>
        <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0' }}>
          Offline status and local data backup.
        </p>
      </div>

      <div className="card">
        <h2 style={{ margin: '0 0 6px', fontSize: 18 }}>Connection &amp; Offline Mode</h2>
        <p style={{ margin: 0, fontSize: 14 }}>
          Status:{' '}
          <span className={`badge ${isOnline ? 'badge-success' : 'badge-danger'}`}>
            {isOnline ? 'Online' : 'Offline — working locally'}
          </span>
        </p>
        <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--text-secondary)' }}>
          Tradie Invoice works offline using IndexedDB and a Service Worker cache for app assets.
        </p>
      </div>

      <div className="card">
        <DataBackup />
      </div>
    </section>
  );
}
