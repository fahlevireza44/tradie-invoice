import type { EntityId, Quote, QuoteStatus } from '../../types';
import { db } from '../database';
import { createCrudRepository } from './base';

const base = createCrudRepository<Quote>(db.quotes);

export const quoteRepository = {
  ...base,

  async listByStatus(status: QuoteStatus): Promise<Quote[]> {
    return db.quotes.where('status').equals(status).toArray();
  },

  async listByClient(clientId: EntityId): Promise<Quote[]> {
    return db.quotes.where('clientId').equals(clientId).toArray();
  },
};
