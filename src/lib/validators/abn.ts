import { extractDigits, type ValidationResult } from './common';

/** Bobot posisi untuk algoritma checksum ABN (11 digit). */
const ABN_WEIGHTS = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19] as const;
const ABN_LENGTH = ABN_WEIGHTS.length;
const ABN_MODULUS = 89;

/**
 * Validasi format dan checksum ABN (Australian Business Number).
 *
 * Algoritma:
 *  1. Kurangi 1 dari digit pertama.
 *  2. Kalikan tiap digit dengan bobot posisinya (10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19).
 *  3. Jumlahkan semua hasil.
 *  4. ABN valid jika jumlahnya habis dibagi 89.
 *
 * PENTING: lolos checksum hanya berarti nomornya BENTUKNYA valid, bukan berarti
 * ABN itu terdaftar atau aktif. Untuk memastikannya gunakan ABN Lookup (abr.business.gov.au).
 */
export function validateAbn(input: string): ValidationResult {
  const extracted = extractDigits(input);
  if (!extracted.valid) return extracted;

  const digits = extracted.value;
  if (digits.length !== ABN_LENGTH) {
    return { valid: false, error: 'wrong_length' };
  }

  const sum = ABN_WEIGHTS.reduce((acc, weight, i) => {
    const digit = digits.charCodeAt(i) - 48; // '0' = 48
    const adjusted = i === 0 ? digit - 1 : digit;
    return acc + adjusted * weight;
  }, 0);

  if (sum % ABN_MODULUS !== 0) {
    return { valid: false, error: 'bad_checksum' };
  }
  return { valid: true, value: digits };
}

export function isValidAbn(input: string): boolean {
  return validateAbn(input).valid;
}

/** Format ABN sebagai "XX XXX XXX XXX". Jika bukan 11 digit, input dikembalikan apa adanya. */
export function formatAbn(input: string): string {
  const extracted = extractDigits(input);
  if (!extracted.valid || extracted.value.length !== ABN_LENGTH) return input;
  const d = extracted.value;
  return `${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5, 8)} ${d.slice(8, 11)}`;
}
