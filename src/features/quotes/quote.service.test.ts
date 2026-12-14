import { beforeEach, describe, expect, it } from 'vitest';
import { businessProfileRepository, db, invoiceRepository } from '../../db';
import { DEMO_BUSINESS_PROFILE } from '../../test/fixtures';
import {
  convertQuoteToInvoice,
  createQuote,
  updateQuoteStatus,
} from './quote.service';

describe('quote.service', () => {
  beforeEach(async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
  });

  it('membuat kuota dengan nomor berurutan', async () => {
    await businessProfileRepository.create(DEMO_BUSINESS_PROFILE);

    const q1 = await createQuote({
      clientId: 'client-1',
      issueDate: '2026-12-01',
      validUntil: '2026-12-31',
      priceMode: 'exclusive',
      items: [{ description: 'Hot water service', quantity: 1, unitPriceCents: 20_000 }],
    });
    const q2 = await createQuote({
      clientId: 'client-2',
      issueDate: '2026-12-02',
      validUntil: '2027-01-02',
      priceMode: 'exclusive',
      items: [{ description: 'Tap replacement', quantity: 2, unitPriceCents: 8_000 }],
    });

    expect(q1.ok && q1.quote.number).toBe('QUO-0001');
    expect(q2.ok && q2.quote.number).toBe('QUO-0002');
    expect(q1.ok && q1.quote.totals.totalCents).toBe(22_000);
  });

  it('mengubah status kuota', async () => {
    const created = await createQuote({
      clientId: 'client-1',
      issueDate: '2026-12-01',
      validUntil: '2026-12-31',
      priceMode: 'exclusive',
      items: [{ description: 'Inspection', quantity: 1, unitPriceCents: 9_500 }],
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const sent = await updateQuoteStatus(created.quote.id, 'sent');
    expect(sent.status).toBe('sent');

    const accepted = await updateQuoteStatus(created.quote.id, 'accepted');
    expect(accepted.status).toBe('accepted');
  });

  it('mengonversi kuota menjadi invoice', async () => {
    await businessProfileRepository.create(DEMO_BUSINESS_PROFILE);

    const created = await createQuote({
      clientId: 'client-1',
      issueDate: '2026-12-01',
      validUntil: '2026-12-31',
      priceMode: 'exclusive',
      items: [{ description: 'Backflow test', quantity: 2, unitPriceCents: 14_500 }],
      notes: 'Includes compliance certificate',
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const { quote, invoice } = await convertQuoteToInvoice(created.quote.id, '2026-12-10');

    expect(quote.status).toBe('accepted');
    expect(quote.convertedInvoiceId).toBe(invoice.id);
    expect(invoice.quoteId).toBe(quote.id);
    expect(invoice.number).toBe('INV-0001');
    expect(invoice.dueDate).toBe('2026-12-24'); // 14 days from DEMO_BUSINESS_PROFILE
    expect(invoice.totals).toEqual(quote.totals);

    // Idempoten jika dipanggil ulang
    const second = await convertQuoteToInvoice(created.quote.id, '2026-12-11');
    expect(second.invoice.id).toBe(invoice.id);
    expect(await invoiceRepository.list()).toHaveLength(1);
  });
});
