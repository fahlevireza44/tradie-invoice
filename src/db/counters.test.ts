import { beforeEach, describe, expect, it } from 'vitest';
import { nextNumber } from './counters';
import { db } from './database';

describe('counters.nextNumber', () => {
  beforeEach(async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
  });

  it('menghasilkan nomor berurutan terpisah untuk invoice dan quote', async () => {
    expect(await nextNumber('invoice')).toBe('INV-0001');
    expect(await nextNumber('invoice')).toBe('INV-0002');
    expect(await nextNumber('quote')).toBe('QUO-0001');
    expect(await nextNumber('invoice')).toBe('INV-0003');
    expect(await nextNumber('quote')).toBe('QUO-0002');
  });

  it('tidak menghasilkan duplikat meski dipanggil bersamaan', async () => {
    const results = await Promise.all(
      Array.from({ length: 10 }, () => nextNumber('invoice')),
    );

    const unique = new Set(results);
    expect(unique.size).toBe(10);
    expect([...results].sort()).toEqual([
      'INV-0001',
      'INV-0002',
      'INV-0003',
      'INV-0004',
      'INV-0005',
      'INV-0006',
      'INV-0007',
      'INV-0008',
      'INV-0009',
      'INV-0010',
    ]);
  });
});
