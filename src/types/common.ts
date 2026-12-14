/**
 * Tipe dasar bersama untuk semua entitas domain.
 */

/** UUID v4 sebagai string. */
export type EntityId = string;

/** Tanggal/waktu dalam format ISO 8601 (mis. "2026-12-12" atau "2026-12-12T10:00:00.000Z"). */
export type ISODateString = string;

/** Jejak waktu pembuatan dan pembaruan entitas. */
export interface Timestamps {
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

/** Kode negara bagian dan teritori Australia. */
export type AustralianState = 'NSW' | 'VIC' | 'QLD' | 'WA' | 'SA' | 'TAS' | 'ACT' | 'NT';

/** Alamat pos Australia. */
export interface Address {
  line1: string;
  line2?: string;
  suburb: string;
  state: AustralianState;
  /** Kode pos 4 digit sebagai string agar angka nol di depan tetap terjaga. */
  postcode: string;
}
