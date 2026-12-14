import { beforeEach, describe, expect, it } from 'vitest';
import { exportDatabaseBackup, importDatabaseBackup } from './backup';
import { db } from './database';
import { clientRepository } from './repositories';
import { seedDatabase } from './seed';

describe('database backup (export/import JSON)', () => {
  beforeEach(async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
  });

  it('mengekspor dan mengimpor ulang seluruh data secara utuh', async () => {
    await seedDatabase();
    const backup = await exportDatabaseBackup();

    expect(backup.version).toBe(1);
    expect(backup.businessProfile?.businessName).toBe("Dave's Plumbing & Gas Pty Ltd");
    expect(backup.clients).toHaveLength(3);
    expect(backup.invoices).toHaveLength(3);
    expect(backup.quotes).toHaveLength(2);

    // Hapus data lalu buat data sementara, kemudian restore dari backup
    await Promise.all(db.tables.map((table) => table.clear()));
    await clientRepository.create({ name: 'Temporary Client' });

    const summary = await importDatabaseBackup(backup);
    expect(summary).toEqual({
      clients: 3,
      quotes: 2,
      invoices: 3,
      itemTemplates: 3,
    });

    const restoredClients = await clientRepository.list();
    expect(restoredClients).toHaveLength(3);
    expect(restoredClients.some((c) => c.name === 'Temporary Client')).toBe(false);
  });

  it('menolak file JSON dengan format tidak valid', async () => {
    await expect(importDatabaseBackup({ version: 99 })).rejects.toThrow();
    await expect(importDatabaseBackup('not-an-object')).rejects.toThrow();
  });
});
