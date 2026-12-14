import { extractDigits, type ValidationResult } from './common';

const BSB_LENGTH = 6;
const ACCOUNT_MIN_LENGTH = 6;
const ACCOUNT_MAX_LENGTH = 9;

/**
 * Validasi format BSB (Bank State Branch): 6 digit, boleh ditulis "062-000" atau "062000".
 *
 * Hanya memeriksa FORMAT. BSB tidak punya checksum, dan modul ini tidak
 * memeriksa apakah BSB benar-benar terdaftar.
 */
export function validateBsb(input: string): ValidationResult {
  const extracted = extractDigits(input);
  if (!extracted.valid) return extracted;
  if (extracted.value.length !== BSB_LENGTH) {
    return { valid: false, error: 'wrong_length' };
  }
  return extracted;
}

export function isValidBsb(input: string): boolean {
  return validateBsb(input).valid;
}

/** Format BSB sebagai "XXX-XXX". Jika bukan 6 digit, input dikembalikan apa adanya. */
export function formatBsb(input: string): string {
  const extracted = extractDigits(input);
  if (!extracted.valid || extracted.value.length !== BSB_LENGTH) return input;
  return `${extracted.value.slice(0, 3)}-${extracted.value.slice(3)}`;
}

/**
 * Validasi format nomor rekening: 6 sampai 9 digit (rentang yang umum di Australia).
 *
 * Hanya memeriksa FORMAT. Beberapa lembaga keuangan punya aturan sendiri,
 * jadi anggap ini pemeriksaan kewajaran, bukan jaminan rekening valid.
 */
export function validateAccountNumber(input: string): ValidationResult {
  const extracted = extractDigits(input);
  if (!extracted.valid) return extracted;
  const length = extracted.value.length;
  if (length < ACCOUNT_MIN_LENGTH || length > ACCOUNT_MAX_LENGTH) {
    return { valid: false, error: 'wrong_length' };
  }
  return extracted;
}

export function isValidAccountNumber(input: string): boolean {
  return validateAccountNumber(input).valid;
}
