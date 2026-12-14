import Dexie, { type EntityTable } from 'dexie';
import type {
  BusinessProfile,
  Client,
  Invoice,
  ItemTemplate,
  Quote,
} from '../types';
import { DB_NAME, SCHEMA_V1 } from './schema';

export type CounterType = 'invoice' | 'quote';

export interface CounterRecord {
  id: CounterType;
  value: number;
}

/**
 * Instance Dexie untuk penyimpanan lokal IndexedDB.
 * Akses langsung ke `db` hanya boleh dilakukan di dalam `src/db/`.
 */
export class TradieInvoiceDB extends Dexie {
  businessProfile!: EntityTable<BusinessProfile, 'id'>;
  clients!: EntityTable<Client, 'id'>;
  quotes!: EntityTable<Quote, 'id'>;
  invoices!: EntityTable<Invoice, 'id'>;
  itemTemplates!: EntityTable<ItemTemplate, 'id'>;
  counters!: EntityTable<CounterRecord, 'id'>;

  constructor(name: string = DB_NAME) {
    super(name);
    this.version(1).stores(SCHEMA_V1);

    // Tempat menambah migrasi versi berikutnya, misalnya:
    // this.version(2).stores(SCHEMA_V2).upgrade(async (tx) => { ... });
  }
}

export const db = new TradieInvoiceDB();
