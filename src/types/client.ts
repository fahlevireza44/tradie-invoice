import type { Address, EntityId, Timestamps } from './common';

/** Data klien penerima kuota dan invoice. */
export interface Client extends Timestamps {
  id: EntityId;
  name: string;
  email?: string;
  phone?: string;
  address?: Address;
  /** 11 digit ABN ternormalisasi sebagai string (opsional). */
  abn?: string;
  notes?: string;
}
