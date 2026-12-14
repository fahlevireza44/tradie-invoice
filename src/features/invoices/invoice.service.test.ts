import { beforeEach, describe, expect, it } from 'vitest';
import { businessProfileRepository, db } from '../../db';
import { DEMO_BUSINESS_PROFILE } from '../../test/fixtures';
import {
  createInvoice,
  isInvoiceOverdue,
  markInvoicePaid,
  markInvoiceSent,
} from './invoice.service';

describe('invoice.service', () => {
  beforeEach(async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
  });

  it('membuat invoice dengan total GST yang benar', async () => {
    await businessProfileRepository.create(DEMO_BUSINESS_PROFILE);

    const result = await createInvoice({
      clientId: 'client-1',
      issueDate: '2026-12-01',
      dueDate: '2026-12-15',
      priceMode: 'exclusive',
      items: [
        { description: 'Call-out fee', quantity: 1, unitPriceCents: 8_000 },
        {
          description: 'Labour',
          quantity: 2.5,
          unitPriceCents: 9_500,
          discount: { type: 'percent', value: 10 },
        },
      ],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.invoice.number).toBe('INV-0001');
    expect(result.invoice.gstRegistered).toBe(true);
    expect(result.invoice.totals.subtotalCents).toBe(29_375);
    expect(result.invoice.totals.gstCents).toBe(2_938);
    expect(result.invoice.totals.totalCents).toBe(32_313);
  });

  it('menandai invoice sebagai dibayar', async () => {
    const created = await createInvoice({
      clientId: 'client-1',
      issueDate: '2026-12-01',
      dueDate: '2026-12-15',
      priceMode: 'exclusive',
      items: [{ description: 'Tap repair', quantity: 1, unitPriceCents: 10_000 }],
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const sent = await markInvoiceSent(created.invoice.id);
    expect(sent.status).toBe('sent');

    const paid = await markInvoicePaid(created.invoice.id, '2026-12-10');
    expect(paid.status).toBe('paid');
    expect(paid.paidDate).toBe('2026-12-10');
  });

  it('menandai invoice terlambat setelah jatuh tempo', async () => {
    const created = await createInvoice({
      clientId: 'client-1',
      issueDate: '2026-12-01',
      dueDate: '2026-12-10',
      status: 'sent',
      priceMode: 'exclusive',
      items: [{ description: 'Tap repair', quantity: 1, unitPriceCents: 10_000 }],
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    expect(isInvoiceOverdue(created.invoice, '2026-12-10')).toBe(false);
    expect(isInvoiceOverdue(created.invoice, '2026-12-11')).toBe(true);

    const paid = await markInvoicePaid(created.invoice.id, '2026-12-11');
    expect(isInvoiceOverdue(paid, '2026-12-12')).toBe(false);
  });
});
