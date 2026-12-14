import type {
  BusinessProfile,
  Client,
  ISODateString,
  Invoice,
  ItemTemplate,
  Quote,
} from '../types';
import { db, type CounterRecord } from './database';

export interface DatabaseBackup {
  version: 1;
  exportedAt: ISODateString;
  businessProfile: BusinessProfile | null;
  clients: Client[];
  quotes: Quote[];
  invoices: Invoice[];
  itemTemplates: ItemTemplate[];
  counters: CounterRecord[];
}

export interface ImportBackupSummary {
  clients: number;
  quotes: number;
  invoices: number;
  itemTemplates: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function assertBackupShape(raw: unknown): asserts raw is DatabaseBackup {
  if (!isRecord(raw) || raw.version !== 1) {
    throw new Error('Invalid backup format: expected version 1 JSON object.');
  }
  if (
    !Array.isArray(raw.clients) ||
    !Array.isArray(raw.quotes) ||
    !Array.isArray(raw.invoices) ||
    !Array.isArray(raw.itemTemplates) ||
    !Array.isArray(raw.counters)
  ) {
    throw new Error('Invalid backup format: missing required data arrays.');
  }
  if (raw.businessProfile !== null && !isRecord(raw.businessProfile)) {
    throw new Error('Invalid backup format: businessProfile must be an object or null.');
  }
}

/**
 * Mengekspor seluruh isi database IndexedDB ke objek JSON terstruktur.
 */
export async function exportDatabaseBackup(): Promise<DatabaseBackup> {
  return db.transaction('r', db.tables, async () => {
    const [profiles, clients, quotes, invoices, itemTemplates, counters] = await Promise.all([
      db.businessProfile.toArray(),
      db.clients.toArray(),
      db.quotes.toArray(),
      db.invoices.toArray(),
      db.itemTemplates.toArray(),
      db.counters.toArray(),
    ]);

    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      businessProfile: profiles[0] ?? null,
      clients,
      quotes,
      invoices,
      itemTemplates,
      counters,
    };
  });
}

/**
 * Mengimpor cadangan JSON ke IndexedDB secara atomik (mengganti data yang ada).
 */
export async function importDatabaseBackup(raw: unknown): Promise<ImportBackupSummary> {
  assertBackupShape(raw);

  await db.transaction('rw', db.tables, async () => {
    await Promise.all(db.tables.map((t) => t.clear()));

    if (raw.businessProfile) {
      await db.businessProfile.put(raw.businessProfile);
    }
    if (raw.clients.length > 0) {
      await db.clients.bulkPut(raw.clients);
    }
    if (raw.quotes.length > 0) {
      await db.quotes.bulkPut(raw.quotes);
    }
    if (raw.invoices.length > 0) {
      await db.invoices.bulkPut(raw.invoices);
    }
    if (raw.itemTemplates.length > 0) {
      await db.itemTemplates.bulkPut(raw.itemTemplates);
    }
    if (raw.counters.length > 0) {
      await db.counters.bulkPut(raw.counters);
    }
  });

  return {
    clients: raw.clients.length,
    quotes: raw.quotes.length,
    invoices: raw.invoices.length,
    itemTemplates: raw.itemTemplates.length,
  };
}
