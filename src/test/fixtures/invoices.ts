import { calculateInvoice, type LineItem, type PriceMode } from '../../lib/gst';
import type { CreateInput } from '../../db/repositories';
import type { EntityId, Invoice, ItemTemplate, Quote } from '../../types';

export const DEMO_ITEM_TEMPLATES: CreateInput<ItemTemplate>[] = [
  {
    name: 'Call-out fee',
    description: 'Standard call-out and inspection fee',
    unitPriceCents: 9_500,
    defaultQuantity: 1,
    gstFree: false,
    unit: 'visit',
  },
  {
    name: 'Plumbing labour',
    description: 'Licensed plumber hourly rate',
    unitPriceCents: 11_000,
    defaultQuantity: 1,
    gstFree: false,
    unit: 'hour',
  },
  {
    name: 'Copper pipe (20mm)',
    description: '20mm copper pipe supply per metre',
    unitPriceCents: 1_850,
    defaultQuantity: 1,
    gstFree: false,
    unit: 'm',
  },
];

export function buildDemoQuoteInput(
  clientId: EntityId,
  number: string,
  options: {
    issueDate: string;
    validUntil: string;
    status: Quote['status'];
    items: LineItem[];
    priceMode?: PriceMode;
    gstRegistered?: boolean;
    notes?: string;
    convertedInvoiceId?: EntityId;
  },
): CreateInput<Quote> {
  const priceMode = options.priceMode ?? 'exclusive';
  const gstRegistered = options.gstRegistered ?? true;
  return {
    number,
    clientId,
    issueDate: options.issueDate,
    validUntil: options.validUntil,
    status: options.status,
    items: options.items,
    priceMode,
    gstRegistered,
    totals: calculateInvoice(options.items, { gstRegistered, priceMode }),
    notes: options.notes,
    convertedInvoiceId: options.convertedInvoiceId,
  };
}

export function buildDemoInvoiceInput(
  clientId: EntityId,
  number: string,
  options: {
    issueDate: string;
    dueDate: string;
    status: Invoice['status'];
    paidDate?: string;
    quoteId?: EntityId;
    items: LineItem[];
    priceMode?: PriceMode;
    gstRegistered?: boolean;
    notes?: string;
  },
): CreateInput<Invoice> {
  const priceMode = options.priceMode ?? 'exclusive';
  const gstRegistered = options.gstRegistered ?? true;
  return {
    number,
    clientId,
    quoteId: options.quoteId,
    issueDate: options.issueDate,
    dueDate: options.dueDate,
    status: options.status,
    paidDate: options.paidDate,
    items: options.items,
    priceMode,
    gstRegistered,
    totals: calculateInvoice(options.items, { gstRegistered, priceMode }),
    notes: options.notes,
  };
}
