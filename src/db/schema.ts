/**
 * Definisi skema dan indeks Dexie (IndexedDB).
 *
 * Setiap perubahan skema di masa depan HARUS menambah versi baru di `database.ts`
 * (mis. `this.version(2).stores(SCHEMA_V2).upgrade(...)`) tanpa mengubah `SCHEMA_V1`.
 */

export const DB_NAME = 'tradie-invoice';

export const SCHEMA_V1 = {
  businessProfile: 'id',
  clients: 'id, name, createdAt',
  quotes: 'id, number, clientId, status, issueDate',
  invoices: 'id, number, clientId, status, dueDate, issueDate',
  itemTemplates: 'id, name',
  counters: 'id',
} as const;
