import { beforeEach, describe, expect, it } from 'vitest';
import { db, invoiceRepository } from '../../db';
import { buildDemoInvoiceInput } from '../../test/fixtures';
import { getDashboardSummary } from './dashboard.service';

describe('dashboard.service', () => {
  beforeEach(async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
  });

  it('menjumlahkan tagihan belum dibayar', async () => {
    await invoiceRepository.create(
      buildDemoInvoiceInput('c1', 'INV-0001', {
        issueDate: '2026-12-01',
        dueDate: '2026-12-20',
        status: 'sent',
        items: [{ description: 'Job 1', quantity: 1, unitPriceCents: 10_000 }], // $110.00
      }),
    );
    await invoiceRepository.create(
      buildDemoInvoiceInput('c1', 'INV-0002', {
        issueDate: '2026-12-02',
        dueDate: '2026-12-25',
        status: 'sent',
        items: [{ description: 'Job 2', quantity: 1, unitPriceCents: 20_000 }], // $220.00
      }),
    );
    await invoiceRepository.create(
      buildDemoInvoiceInput('c1', 'INV-0003', {
        issueDate: '2026-12-03',
        dueDate: '2026-12-25',
        status: 'draft',
        items: [{ description: 'Draft', quantity: 1, unitPriceCents: 50_000 }],
      }),
    );

    const summary = await getDashboardSummary('2026-12-10');
    expect(summary.unpaidCount).toBe(2);
    expect(summary.unpaidTotalCents).toBe(33_000);
  });

  it('mendaftar invoice terlambat', async () => {
    await invoiceRepository.create(
      buildDemoInvoiceInput('c1', 'INV-0001', {
        issueDate: '2026-11-20',
        dueDate: '2026-12-05',
        status: 'sent',
        items: [{ description: 'Late 1', quantity: 1, unitPriceCents: 10_000 }],
      }),
    );
    await invoiceRepository.create(
      buildDemoInvoiceInput('c1', 'INV-0002', {
        issueDate: '2026-12-01',
        dueDate: '2026-12-15',
        status: 'sent',
        items: [{ description: 'Not late yet', quantity: 1, unitPriceCents: 10_000 }],
      }),
    );

    const summary = await getDashboardSummary('2026-12-10');
    expect(summary.overdueInvoices).toHaveLength(1);
    expect(summary.overdueInvoices[0]?.number).toBe('INV-0001');
    expect(summary.overdueTotalCents).toBe(11_000);
  });

  it('menghitung pendapatan bulan ini', async () => {
    await invoiceRepository.create(
      buildDemoInvoiceInput('c1', 'INV-0001', {
        issueDate: '2026-11-20',
        dueDate: '2026-12-04',
        status: 'paid',
        paidDate: '2026-12-02',
        items: [{ description: 'Paid in Dec', quantity: 1, unitPriceCents: 10_000 }], // $110
      }),
    );
    await invoiceRepository.create(
      buildDemoInvoiceInput('c1', 'INV-0002', {
        issueDate: '2026-11-01',
        dueDate: '2026-11-15',
        status: 'paid',
        paidDate: '2026-11-12',
        items: [{ description: 'Paid in Nov', quantity: 1, unitPriceCents: 30_000 }],
      }),
    );

    const summary = await getDashboardSummary('2026-12-12');
    expect(summary.monthlyRevenueCents).toBe(11_000);
  });
});
