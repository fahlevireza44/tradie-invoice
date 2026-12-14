import type { InvoiceTotals, LineItem, PriceMode } from '../lib/gst';
import type { EntityId, ISODateString, Timestamps } from './common';

/** Status siklus hidup kuota. */
export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'rejected';

/** Kuota (penawaran harga) untuk klien. */
export interface Quote extends Timestamps {
  id: EntityId;
  /** Nomor berurutan, misalnya "QUO-0001". */
  number: string;
  clientId: EntityId;
  issueDate: ISODateString;
  validUntil: ISODateString;
  status: QuoteStatus;
  items: LineItem[];
  priceMode: PriceMode;
  /** Snapshot status pendaftaran GST saat kuota dibuat. */
  gstRegistered: boolean;
  /** Snapshot hasil calculateInvoice agar angka historis tidak berubah. */
  totals: InvoiceTotals;
  notes?: string;
  /** ID invoice jika kuota sudah dikonversi menjadi invoice. */
  convertedInvoiceId?: EntityId;
}
