import { calculateInvoice, type LineItem, type PriceMode } from '../../lib/gst';
import type { EntityId, ISODateString, Invoice, InvoiceStatus } from '../../types';

export interface InvoiceDraftInput {
  clientId: EntityId;
  quoteId?: EntityId;
  issueDate: ISODateString;
  dueDate: ISODateString;
  status?: InvoiceStatus;
  paidDate?: ISODateString;
  items: LineItem[];
  priceMode: PriceMode;
  notes?: string;
}

export type InvoiceField = 'clientId' | 'issueDate' | 'dueDate' | 'items';

export type InvoiceErrors = Partial<Record<InvoiceField, string>>;

export type ValidateInvoiceResult =
  | { valid: true; value: InvoiceDraftInput }
  | { valid: false; errors: InvoiceErrors };

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Mengonversi string input dolar (mis. "95.50") menjadi bilangan bulat sen.
 * Mengembalikan `null` jika input tidak valid atau lebih dari 2 desimal.
 */
export function parseDollarsToCents(input: string): number | null {
  const trimmed = input.trim();
  if (!/^-?\d+(\.\d{1,2})?$/.test(trimmed)) {
    return null;
  }
  const negative = trimmed.startsWith('-');
  const unsigned = negative ? trimmed.slice(1) : trimmed;
  const [wholePart = '0', fracPart = ''] = unsigned.split('.');
  const cents = Number(wholePart) * 100 + Number(fracPart.padEnd(2, '0'));
  if (!Number.isSafeInteger(cents)) {
    return null;
  }
  return negative ? -cents : cents;
}

export function validateInvoiceInput(input: InvoiceDraftInput): ValidateInvoiceResult {
  const errors: InvoiceErrors = {};

  if (!input.clientId.trim()) {
    errors.clientId = 'Select a client.';
  }

  if (!ISO_DATE_RE.test(input.issueDate)) {
    errors.issueDate = 'Enter a valid issue date.';
  }

  if (!ISO_DATE_RE.test(input.dueDate)) {
    errors.dueDate = 'Enter a valid due date.';
  } else if (ISO_DATE_RE.test(input.issueDate) && input.dueDate < input.issueDate) {
    errors.dueDate = 'Due date cannot be before issue date.';
  }

  if (input.items.length === 0) {
    errors.items = 'Add at least one line item.';
  } else {
    const hasBlankDesc = input.items.some((item) => !item.description.trim());
    if (hasBlankDesc) {
      errors.items = 'Every line item must have a description.';
    } else {
      try {
        calculateInvoice(input.items, { gstRegistered: true, priceMode: input.priceMode });
      } catch (err) {
        errors.items = err instanceof Error ? err.message : 'Invalid line item values.';
      }
    }
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    value: {
      ...input,
      items: input.items.map((item) => ({
        ...item,
        description: item.description.trim(),
      })),
      notes: input.notes?.trim() || undefined,
    },
  };
}

export type { Invoice };
