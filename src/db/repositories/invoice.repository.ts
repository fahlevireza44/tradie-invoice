import type { EntityId, ISODateString, Invoice, InvoiceStatus } from '../../types';
import { db } from '../database';
import { createCrudRepository } from './base';

const base = createCrudRepository<Invoice>(db.invoices);

export const invoiceRepository = {
  ...base,

  async listByStatus(status: InvoiceStatus): Promise<Invoice[]> {
    return db.invoices.where('status').equals(status).toArray();
  },

  async listByClient(clientId: EntityId): Promise<Invoice[]> {
    return db.invoices.where('clientId').equals(clientId).toArray();
  },

  /** Mengembalikan invoice dengan `issueDate` di rentang `[from, to]` (inklusif). */
  async listByDateRange(from: ISODateString, to: ISODateString): Promise<Invoice[]> {
    return db.invoices.where('issueDate').between(from, to, true, true).toArray();
  },
};
