import { clientRepository, invoiceRepository, quoteRepository } from '../../db';
import { isOverdue, todayISODate } from '../../lib/dates';
import type { Cents } from '../../lib/gst';
import type { Client, ISODateString, Invoice } from '../../types';

export interface DashboardSummary {
  unpaidTotalCents: Cents;
  unpaidCount: number;
  overdueTotalCents: Cents;
  overdueInvoices: Invoice[];
  monthlyRevenueCents: Cents;
  totalInvoices: number;
  totalQuotes: number;
  totalClients: number;
  clientsById: Map<string, Client>;
}

export async function getDashboardSummary(
  today: ISODateString = todayISODate(),
): Promise<DashboardSummary> {
  const [invoices, quotes, clients] = await Promise.all([
    invoiceRepository.list(),
    quoteRepository.list(),
    clientRepository.list(),
  ]);

  const currentMonth = today.slice(0, 7); // YYYY-MM
  let unpaidTotalCents = 0;
  let unpaidCount = 0;
  let overdueTotalCents = 0;
  let monthlyRevenueCents = 0;
  const overdueInvoices: Invoice[] = [];

  for (const inv of invoices) {
    if (inv.status === 'sent') {
      unpaidTotalCents += inv.totals.totalCents;
      unpaidCount += 1;
      if (isOverdue(inv, today)) {
        overdueTotalCents += inv.totals.totalCents;
        overdueInvoices.push(inv);
      }
    } else if (inv.status === 'paid') {
      const revenueDate = inv.paidDate ?? inv.issueDate;
      if (revenueDate.slice(0, 7) === currentMonth) {
        monthlyRevenueCents += inv.totals.totalCents;
      }
    }
  }

  overdueInvoices.sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  return {
    unpaidTotalCents,
    unpaidCount,
    overdueTotalCents,
    overdueInvoices,
    monthlyRevenueCents,
    totalInvoices: invoices.length,
    totalQuotes: quotes.length,
    totalClients: clients.length,
    clientsById: new Map(clients.map((c) => [c.id, c])),
  };
}
