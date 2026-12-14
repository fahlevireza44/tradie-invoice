import {
  businessProfileRepository,
  invoiceRepository,
  nextNumber,
} from '../../db';
import { isOverdue, todayISODate } from '../../lib/dates';
import { calculateInvoice } from '../../lib/gst';
import type { EntityId, ISODateString, Invoice } from '../../types';
import {
  validateInvoiceInput,
  type InvoiceDraftInput,
  type InvoiceErrors,
} from './invoice.schema';

export type SaveInvoiceResult =
  | { ok: true; invoice: Invoice }
  | { ok: false; errors: InvoiceErrors };

export async function listInvoices(): Promise<Invoice[]> {
  const invoices = await invoiceRepository.list();
  return invoices.sort((a, b) => b.issueDate.localeCompare(a.issueDate) || b.number.localeCompare(a.number));
}

export async function getInvoice(id: EntityId): Promise<Invoice | undefined> {
  return invoiceRepository.get(id);
}

export async function createInvoice(input: InvoiceDraftInput): Promise<SaveInvoiceResult> {
  const validation = validateInvoiceInput(input);
  if (!validation.valid) {
    return { ok: false, errors: validation.errors };
  }

  const profile = await businessProfileRepository.get();
  const gstRegistered = profile?.gstRegistered ?? true;
  const totals = calculateInvoice(validation.value.items, {
    gstRegistered,
    priceMode: validation.value.priceMode,
  });
  const number = await nextNumber('invoice');

  const invoice = await invoiceRepository.create({
    number,
    clientId: validation.value.clientId,
    quoteId: validation.value.quoteId,
    issueDate: validation.value.issueDate,
    dueDate: validation.value.dueDate,
    status: validation.value.status ?? 'draft',
    paidDate: validation.value.paidDate,
    items: validation.value.items,
    priceMode: validation.value.priceMode,
    gstRegistered,
    totals,
    notes: validation.value.notes,
  });

  return { ok: true, invoice };
}

export async function updateInvoice(
  id: EntityId,
  input: InvoiceDraftInput,
): Promise<SaveInvoiceResult> {
  const validation = validateInvoiceInput(input);
  if (!validation.valid) {
    return { ok: false, errors: validation.errors };
  }

  const existing = await invoiceRepository.get(id);
  if (!existing) {
    throw new Error(`Invoice not found: ${id}`);
  }

  const totals = calculateInvoice(validation.value.items, {
    gstRegistered: existing.gstRegistered,
    priceMode: validation.value.priceMode,
  });

  const updated = await invoiceRepository.update(id, {
    clientId: validation.value.clientId,
    issueDate: validation.value.issueDate,
    dueDate: validation.value.dueDate,
    status: validation.value.status ?? existing.status,
    paidDate: validation.value.paidDate,
    items: validation.value.items,
    priceMode: validation.value.priceMode,
    totals,
    notes: validation.value.notes,
  });

  if (!updated) {
    throw new Error(`Invoice not found: ${id}`);
  }

  return { ok: true, invoice: updated };
}

export async function markInvoiceSent(id: EntityId): Promise<Invoice> {
  const updated = await invoiceRepository.update(id, { status: 'sent' });
  if (!updated) {
    throw new Error(`Invoice not found: ${id}`);
  }
  return updated;
}

export async function markInvoicePaid(
  id: EntityId,
  paidDate: ISODateString = todayISODate(),
): Promise<Invoice> {
  const updated = await invoiceRepository.update(id, {
    status: 'paid',
    paidDate,
  });
  if (!updated) {
    throw new Error(`Invoice not found: ${id}`);
  }
  return updated;
}

export async function deleteInvoice(id: EntityId): Promise<void> {
  await invoiceRepository.delete(id);
}

export function isInvoiceOverdue(
  invoice: Pick<Invoice, 'status' | 'dueDate'>,
  today: ISODateString = todayISODate(),
): boolean {
  return isOverdue(invoice, today);
}
