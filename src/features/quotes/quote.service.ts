import {
  businessProfileRepository,
  invoiceRepository,
  nextNumber,
  quoteRepository,
} from '../../db';
import { calculateDueDate, todayISODate } from '../../lib/dates';
import { calculateInvoice } from '../../lib/gst';
import type { EntityId, ISODateString, Invoice, Quote, QuoteStatus } from '../../types';
import {
  validateQuoteInput,
  type QuoteDraftInput,
  type QuoteErrors,
} from './quote.schema';

export type SaveQuoteResult =
  | { ok: true; quote: Quote }
  | { ok: false; errors: QuoteErrors };

export async function listQuotes(): Promise<Quote[]> {
  const quotes = await quoteRepository.list();
  return quotes.sort((a, b) => b.issueDate.localeCompare(a.issueDate) || b.number.localeCompare(a.number));
}

export async function getQuote(id: EntityId): Promise<Quote | undefined> {
  return quoteRepository.get(id);
}

export async function createQuote(input: QuoteDraftInput): Promise<SaveQuoteResult> {
  const validation = validateQuoteInput(input);
  if (!validation.valid) {
    return { ok: false, errors: validation.errors };
  }

  const profile = await businessProfileRepository.get();
  const gstRegistered = profile?.gstRegistered ?? true;
  const totals = calculateInvoice(validation.value.items, {
    gstRegistered,
    priceMode: validation.value.priceMode,
  });
  const number = await nextNumber('quote');

  const quote = await quoteRepository.create({
    number,
    clientId: validation.value.clientId,
    issueDate: validation.value.issueDate,
    validUntil: validation.value.validUntil,
    status: validation.value.status ?? 'draft',
    items: validation.value.items,
    priceMode: validation.value.priceMode,
    gstRegistered,
    totals,
    notes: validation.value.notes,
  });

  return { ok: true, quote };
}

export async function updateQuote(
  id: EntityId,
  input: QuoteDraftInput,
): Promise<SaveQuoteResult> {
  const validation = validateQuoteInput(input);
  if (!validation.valid) {
    return { ok: false, errors: validation.errors };
  }

  const existing = await quoteRepository.get(id);
  if (!existing) {
    throw new Error(`Quote not found: ${id}`);
  }

  const totals = calculateInvoice(validation.value.items, {
    gstRegistered: existing.gstRegistered,
    priceMode: validation.value.priceMode,
  });

  const updated = await quoteRepository.update(id, {
    clientId: validation.value.clientId,
    issueDate: validation.value.issueDate,
    validUntil: validation.value.validUntil,
    status: validation.value.status ?? existing.status,
    items: validation.value.items,
    priceMode: validation.value.priceMode,
    totals,
    notes: validation.value.notes,
  });

  if (!updated) {
    throw new Error(`Quote not found: ${id}`);
  }

  return { ok: true, quote: updated };
}

export async function updateQuoteStatus(id: EntityId, status: QuoteStatus): Promise<Quote> {
  const updated = await quoteRepository.update(id, { status });
  if (!updated) {
    throw new Error(`Quote not found: ${id}`);
  }
  return updated;
}

export async function convertQuoteToInvoice(
  quoteId: EntityId,
  issueDate: ISODateString = todayISODate(),
): Promise<{ quote: Quote; invoice: Invoice }> {
  const quote = await quoteRepository.get(quoteId);
  if (!quote) {
    throw new Error(`Quote not found: ${quoteId}`);
  }

  if (quote.convertedInvoiceId) {
    const existingInvoice = await invoiceRepository.get(quote.convertedInvoiceId);
    if (existingInvoice) {
      return { quote, invoice: existingInvoice };
    }
  }

  const profile = await businessProfileRepository.get();
  const termsDays = profile?.defaultPaymentTermsDays ?? 14;
  const dueDate = calculateDueDate(issueDate, termsDays);
  const number = await nextNumber('invoice');

  const invoice = await invoiceRepository.create({
    number,
    clientId: quote.clientId,
    quoteId: quote.id,
    issueDate,
    dueDate,
    status: 'draft',
    items: quote.items,
    priceMode: quote.priceMode,
    gstRegistered: quote.gstRegistered,
    totals: quote.totals,
    notes: quote.notes,
  });

  const updatedQuote = await quoteRepository.update(quote.id, {
    status: 'accepted',
    convertedInvoiceId: invoice.id,
  });

  if (!updatedQuote) {
    throw new Error(`Failed to update quote after conversion: ${quote.id}`);
  }

  return { quote: updatedQuote, invoice };
}

export async function deleteQuote(id: EntityId): Promise<void> {
  await quoteRepository.delete(id);
}
