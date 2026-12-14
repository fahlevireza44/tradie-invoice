import { calculateInvoice, type LineItem, type PriceMode } from '../../lib/gst';
import type { EntityId, ISODateString, QuoteStatus } from '../../types';

export interface QuoteDraftInput {
  clientId: EntityId;
  issueDate: ISODateString;
  validUntil: ISODateString;
  status?: QuoteStatus;
  items: LineItem[];
  priceMode: PriceMode;
  notes?: string;
}

export type QuoteField = 'clientId' | 'issueDate' | 'validUntil' | 'items';

export type QuoteErrors = Partial<Record<QuoteField, string>>;

export type ValidateQuoteResult =
  | { valid: true; value: QuoteDraftInput }
  | { valid: false; errors: QuoteErrors };

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function validateQuoteInput(input: QuoteDraftInput): ValidateQuoteResult {
  const errors: QuoteErrors = {};

  if (!input.clientId.trim()) {
    errors.clientId = 'Select a client.';
  }

  if (!ISO_DATE_RE.test(input.issueDate)) {
    errors.issueDate = 'Enter a valid issue date.';
  }

  if (!ISO_DATE_RE.test(input.validUntil)) {
    errors.validUntil = 'Enter a valid expiry date.';
  } else if (ISO_DATE_RE.test(input.issueDate) && input.validUntil < input.issueDate) {
    errors.validUntil = 'Valid-until date cannot be before issue date.';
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
