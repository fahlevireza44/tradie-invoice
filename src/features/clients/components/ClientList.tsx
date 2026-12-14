import { formatAbn } from '../../../lib/validators';
import type { Client, EntityId } from '../../../types';

interface ClientListProps {
  clients: readonly Client[];
  onEdit: (client: Client) => void;
  onDelete: (id: EntityId, name: string) => void;
}

export function ClientList({ clients, onEdit, onDelete }: ClientListProps) {
  if (clients.length === 0) {
    return (
      <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
        No clients match your search.
      </p>
    );
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead>
          <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--border-color)' }}>
            <th style={{ padding: 10 }}>Name</th>
            <th style={{ padding: 10 }}>Email</th>
            <th style={{ padding: 10 }}>Phone</th>
            <th style={{ padding: 10 }}>ABN</th>
            <th style={{ padding: 10, textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => (
            <tr key={client.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <td style={{ padding: 10, fontWeight: 600 }}>{client.name}</td>
              <td style={{ padding: 10 }}>{client.email ?? '—'}</td>
              <td style={{ padding: 10 }}>{client.phone ?? '—'}</td>
              <td style={{ padding: 10 }}>{client.abn ? formatAbn(client.abn) : '—'}</td>
              <td style={{ padding: 10, textAlign: 'right' }}>
                <div style={{ display: 'inline-flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => onEdit(client)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => onDelete(client.id, client.name)}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
