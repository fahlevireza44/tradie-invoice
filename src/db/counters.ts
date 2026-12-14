import { db, type CounterType } from './database';

const COUNTER_PREFIX: Record<CounterType, string> = {
  invoice: 'INV',
  quote: 'QUO',
};

const NUMBER_PAD_LENGTH = 4;

/**
 * Menghasilkan nomor berurutan berikutnya secara atomik di dalam transaksi Dexie.
 * Contoh: "INV-0001", "QUO-0001".
 */
export async function nextNumber(type: CounterType): Promise<string> {
  const nextValue = await db.transaction('rw', db.counters, async () => {
    const existing = await db.counters.get(type);
    const updated = (existing?.value ?? 0) + 1;
    await db.counters.put({ id: type, value: updated });
    return updated;
  });

  const prefix = COUNTER_PREFIX[type];
  const padded = String(nextValue).padStart(NUMBER_PAD_LENGTH, '0');
  return `${prefix}-${padded}`;
}
