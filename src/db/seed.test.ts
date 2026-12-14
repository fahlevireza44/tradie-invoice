import { beforeEach, describe, expect, it } from 'vitest';
import { calculateInvoice } from '../lib/gst';
import { isValidAbn } from '../lib/validators';
import { db } from './database';
import {
  businessProfileRepository,
  clientRepository,
  invoiceRepository,
  itemTemplateRepository,
  quoteRepository,
} from './repositories';
import { seedDatabase } from './seed';

describe('seedDatabase', () => {
  beforeEach(async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
  });

  it('mengisi data demo yang valid dan idempoten', async () => {
    const firstRun = await seedDatabase();
    expect(firstRun).toBe(true);

    const profile = await businessProfileRepository.get();
    expect(profile).toBeDefined();
    expect(isValidAbn(profile!.abn)).toBe(true);

    const clients = await clientRepository.list();
    expect(clients).toHaveLength(3);

    const templates = await itemTemplateRepository.list();
    expect(templates.length).toBeGreaterThan(0);

    const quotes = await quoteRepository.list();
    expect(quotes.length).toBeGreaterThan(0);
    for (const quote of quotes) {
      expect(quote.totals).toEqual(
        calculateInvoice(quote.items, {
          gstRegistered: quote.gstRegistered,
          priceMode: quote.priceMode,
        }),
      );
    }

    const invoices = await invoiceRepository.list();
    expect(invoices.length).toBeGreaterThan(0);
    for (const invoice of invoices) {
      expect(invoice.totals).toEqual(
        calculateInvoice(invoice.items, {
          gstRegistered: invoice.gstRegistered,
          priceMode: invoice.priceMode,
        }),
      );
    }

    const secondRun = await seedDatabase();
    expect(secondRun).toBe(false);
    expect(await clientRepository.list()).toHaveLength(3);
  });
});
