import type { InvoiceTotals, LineItem, PriceMode } from '../lib/gst';
import type { EntityId, ISODateString, Timestamps } from './common';

/**
 * Status invoice yang disimpan di database.
 * Catatan: "overdue" TIDAK disimpan; status tersebut diturunkan melalui isOverdue(invoice, today).
 */
export type InvoiceStatus = 'draft' | 'sent' | 'paid';

/** Tagihan (invoice) kepada klien. */
export interface Invoice extends Timestamps {
  id: EntityId;
  /** Nomor berurutan, misalnya "INV-0001". */
  number: string;
  clientId: EntityId;
  /** ID kuota asal jika invoice dibuat dari konversi kuota. */
  quoteId?: EntityId;
  issueDate: ISODateString;
  dueDate: ISODateString;
  status: InvoiceStatus;
  paidDate?: ISODateString;
  items: LineItem[];
  priceMode: PriceMode;
  /** Snapshot status pendaftaran GST saat invoice dibuat. */
  gstRegistered: boolean;
  /** Snapshot hasil calculateInvoice agar angka historis tidak berubah. */
  totals: InvoiceTotals;
  notes?: string;
}
