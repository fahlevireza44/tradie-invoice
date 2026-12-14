import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../db/database';
import {
  createClient,
  deleteClient,
  listClients,
  searchClients,
  updateClient,
} from './client.service';

describe('client.service', () => {
  beforeEach(async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
  });

  it('menambah klien', async () => {
    const result = await createClient({
      name: '  Sarah Jenkins  ',
      email: 'sarah@example.com.au',
      abn: '51 824 753 556',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.client.name).toBe('Sarah Jenkins');
    expect(result.client.abn).toBe('51824753556');

    const all = await listClients();
    expect(all).toHaveLength(1);
    expect(all[0]?.id).toBe(result.client.id);
  });

  it('mencari klien berdasarkan nama', async () => {
    await createClient({ name: 'Sarah Jenkins', email: 'sarah@example.com.au' });
    await createClient({ name: 'Cornerstone Espresso Bar', email: 'accounts@cornerstone.com.au' });
    await createClient({ name: 'Harbourview Strata Management' });

    const matches = await searchClients('espresso');
    expect(matches).toHaveLength(1);
    expect(matches[0]?.name).toBe('Cornerstone Espresso Bar');

    expect(await searchClients('')).toHaveLength(3);
  });

  it('menolak email yang tidak valid', async () => {
    const result = await createClient({
      name: 'Invalid Email Client',
      email: 'not-an-email',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;

    expect(result.errors.email).toBeDefined();
    expect(await listClients()).toHaveLength(0);
  });

  it('memperbarui dan menghapus klien', async () => {
    const created = await createClient({ name: 'Old Name' });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const updated = await updateClient(created.client.id, {
      name: 'Updated Name',
      phone: '0412 000 000',
    });
    expect(updated.ok).toBe(true);
    if (updated.ok) {
      expect(updated.client.name).toBe('Updated Name');
      expect(updated.client.phone).toBe('0412 000 000');
    }

    await deleteClient(created.client.id);
    expect(await listClients()).toHaveLength(0);
  });
});
