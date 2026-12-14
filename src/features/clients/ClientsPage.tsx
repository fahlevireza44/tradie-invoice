import { useCallback, useEffect, useId, useState } from 'react';
import { useAppContext } from '../../app/providers';
import type { CreateInput } from '../../db/repositories';
import type { Client, EntityId } from '../../types';
import type { ClientErrors } from './client.schema';
import {
  createClient,
  deleteClient,
  searchClients,
  updateClient,
} from './client.service';
import { ClientForm } from './components/ClientForm';
import { ClientList } from './components/ClientList';

const EMPTY_CLIENT: CreateInput<Client> = {
  name: '',
  email: '',
  phone: '',
  abn: '',
  notes: '',
};

export function ClientsPage() {
  const { ready, showToast } = useAppContext();
  const searchId = useId();
  const [query, setQuery] = useState('');
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Client | 'new' | null>(null);
  const [errors, setErrors] = useState<ClientErrors>({});
  const [saving, setSaving] = useState(false);

  const loadClients = useCallback(async (searchText: string) => {
    const list = await searchClients(searchText);
    setClients(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!ready) return;
    void loadClients(query);
  }, [ready, query, loadClients]);

  async function handleSave(input: CreateInput<Client>) {
    setSaving(true);
    try {
      const result =
        editing && editing !== 'new'
          ? await updateClient(editing.id, input)
          : await createClient(input);

      if (!result.ok) {
        setErrors(result.errors);
        showToast('Please fix the highlighted fields.', 'error');
        return;
      }

      setErrors({});
      setEditing(null);
      await loadClients(query);
      showToast(editing === 'new' ? 'Client added.' : 'Client updated.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: EntityId, name: string) {
    if (!window.confirm(`Delete client "${name}"?`)) {
      return;
    }
    await deleteClient(id);
    await loadClients(query);
    showToast('Client deleted.');
  }

  return (
    <section aria-labelledby="clients-heading">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 16,
        }}
      >
        <div>
          <h1 id="clients-heading" style={{ margin: 0 }}>
            Clients
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Manage customer contact details and optional ABNs.
          </p>
        </div>
        {!editing && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setErrors({});
              setEditing('new');
            }}
          >
            + Add Client
          </button>
        )}
      </div>

      {editing && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h2 style={{ marginTop: 0, fontSize: 18 }}>
            {editing === 'new' ? 'New Client' : `Edit ${editing.name}`}
          </h2>
          <ClientForm
            key={editing === 'new' ? 'new' : editing.id}
            initialValue={editing === 'new' ? EMPTY_CLIENT : editing}
            errors={errors}
            saving={saving}
            submitLabel={editing === 'new' ? 'Add Client' : 'Save Changes'}
            onSubmit={handleSave}
            onCancel={() => {
              setErrors({});
              setEditing(null);
            }}
          />
        </div>
      )}

      <div className="card">
        <div className="field" style={{ maxWidth: 360, marginBottom: 16 }}>
          <label htmlFor={searchId}>Search clients</label>
          <input
            id={searchId}
            type="search"
            placeholder="Name, email, or ABN…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {loading ? (
          <p>Loading clients…</p>
        ) : (
          <ClientList
            clients={clients}
            onEdit={(client) => {
              setErrors({});
              setEditing(client);
            }}
            onDelete={handleDelete}
          />
        )}
      </div>
    </section>
  );
}
