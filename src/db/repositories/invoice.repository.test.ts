import { beforeEach, describe, expect, it } from 'vitest';
import { buildDemoInvoiceInput } from '../../test/fixtures';
import { db } from '../database';
import { invoiceRepository } from './invoice.repository';

describe('invoice.repository', () => {
  beforeEach(async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
  });

  it('membuat dan membaca invoice', async () => {
    const input = buildDemoInvoiceInput('client-1', 'INV-0001', {
      issueDate: '2026-12-01',
      dueDate: '2026-12-15',
      status: 'draft',
      items: [{ description: 'Call-out fee', quantity: 1, unitPriceCents: 8_000 }],
    });

    const created = await invoiceRepository.create(input);
    expect(created.id).toBeTruthy();
    expect(created.createdAt).toBeTruthy();
    expect(created.updatedAt).toBeTruthy();
    expect(created.totals.totalCents).toBe(8_800);

    const fetched = await invoiceRepository.get(created.id);
    expect(fetched).toEqual(created);

    const all = await invoiceRepository.list();
    expect(all).toHaveLength(1);
  });

  it('memfilter invoice berdasarkan status', async () => {
    await invoiceRepository.create(
      buildDemoInvoiceInput('client-1', 'INV-0001', {
        issueDate: '2026-12-01',
        dueDate: '2026-12-15',
        status: 'draft',
        items: [{ description: 'Item A', quantity: 1, unitPriceCents: 1_000 }],
      }),
    );
    await invoiceRepository.create(
      buildDemoInvoiceInput('client-1', 'INV-0002', {
        issueDate: '2026-12-02',
        dueDate: '2026-12-16',
        status: 'sent',
        items: [{ description: 'Item B', quantity: 1, unitPriceCents: 2_000 }],
      }),
    );
    await invoiceRepository.create(
      buildDemoInvoiceInput('client-2', 'INV-0003', {
        issueDate: '2026-12-03',
        dueDate: '2026-12-17',
        status: 'paid',
        paidDate: '2026-12-04',
        items: [{ description: 'Item C', quantity: 1, unitPriceCents: 3_000 }],
      }),
    );

    const sent = await invoiceRepository.listByStatus('sent');
    expect(sent).toHaveLength(1);
    expect(sent[0]?.number).toBe('INV-0002');

    const paid = await invoiceRepository.listByStatus('paid');
    expect(paid).toHaveLength(1);
    expect(paid[0]?.number).toBe('INV-0003');
  });

  it('mengubah status invoice', async () => {
    const created = await invoiceRepository.create(
      buildDemoInvoiceInput('client-1', 'INV-0001', {
        issueDate: '2026-12-01',
        dueDate: '2026-12-15',
        status: 'draft',
        items: [{ description: 'Item A', quantity: 1, unitPriceCents: 5_000 }],
      }),
    );

    const updated = await invoiceRepository.update(created.id, {
      status: 'paid',
      paidDate: '2026-12-10',
    });

    expect(updated?.status).toBe('paid');
    expect(updated?.paidDate).toBe('2026-12-10');
    expect(updated?.createdAt).toBe(created.createdAt);

    const fetched = await invoiceRepository.get(created.id);
    expect(fetched?.status).toBe('paid');
  });

  it('memfilter invoice berdasarkan klien dan rentang tanggal, serta menghapus invoice', async () => {
    const inv1 = await invoiceRepository.create(
      buildDemoInvoiceInput('client-1', 'INV-0001', {
        issueDate: '2026-10-01',
        dueDate: '2026-10-15',
        status: 'paid',
        paidDate: '2026-10-10',
        items: [{ description: 'Q2 job', quantity: 1, unitPriceCents: 10_000 }],
      }),
    );
    await invoiceRepository.create(
      buildDemoInvoiceInput('client-1', 'INV-0002', {
        issueDate: '2026-12-05',
        dueDate: '2026-12-19',
        status: 'sent',
        items: [{ description: 'Dec job', quantity: 1, unitPriceCents: 10_000 }],
      }),
    );
    await invoiceRepository.create(
      buildDemoInvoiceInput('client-2', 'INV-0003', {
        issueDate: '2026-12-10',
        dueDate: '2026-12-24',
        status: 'draft',
        items: [{ description: 'Other client', quantity: 1, unitPriceCents: 10_000 }],
      }),
    );

    const client1Invoices = await invoiceRepository.listByClient('client-1');
    expect(client1Invoices).toHaveLength(2);

    const decInvoices = await invoiceRepository.listByDateRange('2026-12-01', '2026-12-31');
    expect(decInvoices.map((i) => i.number).sort()).toEqual(['INV-0002', 'INV-0003']);

    await invoiceRepository.delete(inv1.id);
    expect(await invoiceRepository.get(inv1.id)).toBeUndefined();
  });

  it('mengembalikan undefined saat mengubah invoice yang tidak ada', async () => {
    const result = await invoiceRepository.update('non-existent-id', { status: 'sent' });
    expect(result).toBeUndefined();
  });
});
