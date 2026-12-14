import { useId, useState, type ChangeEvent } from 'react';
import { useAppContext } from '../../../app/providers';
import { exportDatabaseBackup, importDatabaseBackup } from '../../../db';
import { todayISODate } from '../../../lib/dates';

export function DataBackup({ onRestored }: { onRestored?: () => void }) {
  const { showToast } = useAppContext();
  const inputId = useId();
  const errorId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleExport() {
    setBusy(true);
    setError(null);
    try {
      const backup = await exportDatabaseBackup();
      const json = JSON.stringify(backup, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `tradie-invoice-backup-${todayISODate()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast('JSON backup exported.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to export backup.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setBusy(true);
    setError(null);
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const summary = await importDatabaseBackup(parsed);
      showToast(
        `Restored ${summary.clients} clients, ${summary.quotes} quotes, and ${summary.invoices} invoices.`,
      );
      onRestored?.();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid backup JSON file.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setBusy(false);
      event.target.value = '';
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <h2 style={{ margin: '0 0 4px', fontSize: 18 }}>Data Backup (JSON)</h2>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
          All data is stored locally on this device (IndexedDB). Export a JSON backup regularly or
          restore from a previous backup.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" className="btn btn-primary" onClick={handleExport} disabled={busy}>
          Export JSON Backup
        </button>
      </div>

      <div className="field" style={{ maxWidth: 420 }}>
        <label htmlFor={inputId}>Import JSON Backup (replaces current local data)</label>
        <input
          id={inputId}
          type="file"
          accept="application/json,.json"
          disabled={busy}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={handleImport}
        />
        {error && (
          <span id={errorId} className="field-error" role="alert">
            {error}
          </span>
        )}
      </div>
    </div>
  );
}
