/**
 * Tipe dan helper bersama untuk semua validator.
 * Hasil validasi berupa kode galat (bukan teks), supaya UI bebas memilih
 * bahasa pesan dan mudah diuji.
 */

export type ValidationErrorCode =
  /** Input kosong atau hanya spasi. */
  | 'empty'
  /** Berisi karakter selain angka, spasi, dan tanda hubung. */
  | 'invalid_characters'
  /** Jumlah digit tidak sesuai. */
  | 'wrong_length'
  /** Digit pemeriksa (checksum) tidak cocok. */
  | 'bad_checksum';

export type ValidationResult =
  /** `value` adalah versi ternormalisasi (hanya digit). */
  | { valid: true; value: string }
  | { valid: false; error: ValidationErrorCode };

/**
 * Hapus spasi dan tanda hubung, lalu pastikan sisanya hanya digit ASCII 0-9.
 * Digit non-ASCII (misalnya angka lebar penuh) ditolak.
 */
export function extractDigits(input: string): ValidationResult {
  const digits = input.replace(/[\s-]+/g, '');
  if (digits === '') {
    return { valid: false, error: 'empty' };
  }
  if (!/^[0-9]+$/.test(digits)) {
    return { valid: false, error: 'invalid_characters' };
  }
  return { valid: true, value: digits };
}
