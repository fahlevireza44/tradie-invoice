import {
  DEMO_BUSINESS_PROFILE,
  DEMO_CLIENTS,
  DEMO_ITEM_TEMPLATES,
  buildDemoInvoiceInput,
  buildDemoQuoteInput,
} from '../test/fixtures';
import { nextNumber } from './counters';
import { db } from './database';
import {
  businessProfileRepository,
  clientRepository,
  invoiceRepository,
  itemTemplateRepository,
  quoteRepository,
} from './repositories';

/**
 * Mengisi database dengan data demo untuk satu tradie jika profil bisnis belum ada.
 * Mengembalikan `true` jika seed dijalankan, atau `false` jika data sudah ada.
 */
export async function seedDatabase(): Promise<boolean> {
  const existingProfile = await businessProfileRepository.get();
  if (existingProfile) {
    return false;
  }

  await db.transaction(
    'rw',
    [db.businessProfile, db.clients, db.quotes, db.invoices, db.itemTemplates, db.counters],
    async () => {
      await businessProfileRepository.create(DEMO_BUSINESS_PROFILE);

      const clients = [];
      for (const clientInput of DEMO_CLIENTS) {
        clients.push(await clientRepository.create(clientInput));
      }

      for (const templateInput of DEMO_ITEM_TEMPLATES) {
        await itemTemplateRepository.create(templateInput);
      }

      const [client1, client2, client3] = clients;
      if (!client1 || !client2 || !client3) {
        return;
      }

      const quote1Number = await nextNumber('quote');
      const quote1 = await quoteRepository.create(
        buildDemoQuoteInput(client1.id, quote1Number, {
          issueDate: '2026-11-15',
          validUntil: '2026-12-15',
          status: 'accepted',
          items: [
            { description: 'Call-out fee', quantity: 1, unitPriceCents: 9_500 },
            { description: 'Plumbing labour (hot water valve)', quantity: 2.5, unitPriceCents: 11_000 },
            { description: 'Copper pipe (20mm)', quantity: 3, unitPriceCents: 1_850 },
          ],
          notes: 'Replace tempering valve on hot water unit.',
        }),
      );

      const quote2Number = await nextNumber('quote');
      await quoteRepository.create(
        buildDemoQuoteInput(client3.id, quote2Number, {
          issueDate: '2026-12-05',
          validUntil: '2027-01-05',
          status: 'sent',
          items: [
            { description: 'Annual backflow prevention test', quantity: 4, unitPriceCents: 14_500 },
          ],
          notes: 'Includes council compliance certificate.',
        }),
      );

      const inv1Number = await nextNumber('invoice');
      const inv1 = await invoiceRepository.create(
        buildDemoInvoiceInput(client1.id, inv1Number, {
          issueDate: '2026-11-20',
          dueDate: '2026-12-04',
          status: 'paid',
          paidDate: '2026-11-28',
          quoteId: quote1.id,
          items: quote1.items,
          notes: 'Paid via EFT.',
        }),
      );

      await quoteRepository.update(quote1.id, { convertedInvoiceId: inv1.id });

      const inv2Number = await nextNumber('invoice');
      await invoiceRepository.create(
        buildDemoInvoiceInput(client2.id, inv2Number, {
          issueDate: '2026-11-25',
          dueDate: '2026-12-09',
          status: 'sent',
          items: [
            { description: 'Call-out fee', quantity: 1, unitPriceCents: 9_500 },
            {
              description: 'Grease trap line clearing',
              quantity: 1.5,
              unitPriceCents: 11_000,
              discount: { type: 'percent', value: 10 },
            },
          ],
          notes: '14-day payment terms.',
        }),
      );

      const inv3Number = await nextNumber('invoice');
      await invoiceRepository.create(
        buildDemoInvoiceInput(client3.id, inv3Number, {
          issueDate: '2026-12-10',
          dueDate: '2026-12-24',
          status: 'draft',
          items: [
            { description: 'Common area tap replacement', quantity: 2, unitPriceCents: 8_500 },
          ],
        }),
      );
    },
  );

  return true;
}
