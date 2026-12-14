import type { Cents } from '../lib/gst';
import type { EntityId, Timestamps } from './common';

/** Template layanan atau material yang sering dipakai pada baris kuota/invoice. */
export interface ItemTemplate extends Timestamps {
  id: EntityId;
  name: string;
  description: string;
  /** Harga satuan dalam bilangan bulat sen. */
  unitPriceCents: Cents;
  defaultQuantity?: number;
  gstFree: boolean;
  unit?: string;
}
