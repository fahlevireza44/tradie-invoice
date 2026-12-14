import { beforeEach, describe, expect, it } from 'vitest';
import { buildDemoQuoteInput } from '../../test/fixtures';
import { db } from '../database';
import { quoteRepository } from './quote.repository';

describe('quote.repository', () => {
  beforeEach(async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
  });

  it('melakukan CRUD kuota dan memfilter berdasarkan status serta klien', async () => {
    const q1 = await quoteRepository.create(
      buildDemoQuoteInput('client-1', 'QUO-0001', {
        issueDate: '2026-12-01',
        validUntil: '2026-12-31',
        status: 'draft',
        items: [{ description: 'Tap repair', quantity: 1, unitPriceCents: 12_000 }],
      }),
    );
    await quoteRepository.create(
      buildDemoQuoteInput('client-2', 'QUO-0002', {
        issueDate: '2026-12-02',
        validUntil: '2027-01-02',
        status: 'accepted',
        items: [{ description: 'Pipe install', quantity: 2, unitPriceCents: 15_000 }],
      }),
    );

    expect(await quoteRepository.list()).toHaveLength(2);
    expect(await quoteRepository.listByStatus('accepted')).toHaveLength(1);
    expect(await quoteRepository.listByClient('client-1')).toHaveLength(1);

    const updated = await quoteRepository.update(q1.id, { status: 'sent' });
    expect(updated?.status).toBe('sent');

    await quoteRepository.delete(q1.id);
    expect(await quoteRepository.get(q1.id)).toBeUndefined();
  });
});
