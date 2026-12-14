import { describe, expect, it } from 'vitest';
import {
  formatBsb,
  isValidAccountNumber,
  isValidBsb,
  validateAccountNumber,
  validateBsb,
} from './bank';

describe('validateBsb', () => {
  it('menerima 6 digit dengan atau tanpa pemisah', () => {
    expect(validateBsb('062000')).toEqual({ valid: true, value: '062000' });
    expect(validateBsb('062-000')).toEqual({ valid: true, value: '062000' });
    expect(validateBsb(' 062 000 ')).toEqual({ valid: true, value: '062000' });
  });

  it('mempertahankan angka nol di depan', () => {
    const result = validateBsb('012-345');
    expect(result).toEqual({ valid: true, value: '012345' });
  });

  it('menolak jumlah digit yang salah', () => {
    expect(validateBsb('12345')).toEqual({ valid: false, error: 'wrong_length' });
    expect(validateBsb('1234567')).toEqual({ valid: false, error: 'wrong_length' });
  });

  it('menolak karakter selain angka', () => {
    expect(validateBsb('06A-000')).toEqual({ valid: false, error: 'invalid_characters' });
  });

  it('menolak input kosong', () => {
    expect(validateBsb('')).toEqual({ valid: false, error: 'empty' });
    expect(isValidBsb('  ')).toBe(false);
  });
});

describe('formatBsb', () => {
  it('memformat sebagai XXX-XXX', () => {
    expect(formatBsb('062000')).toBe('062-000');
    expect(formatBsb('062 000')).toBe('062-000');
  });

  it('mengembalikan input apa adanya jika bukan 6 digit', () => {
    expect(formatBsb('0620')).toBe('0620');
  });
});

describe('validateAccountNumber', () => {
  it('menerima 6 sampai 9 digit', () => {
    expect(validateAccountNumber('123456')).toEqual({ valid: true, value: '123456' });
    expect(validateAccountNumber('123456789')).toEqual({ valid: true, value: '123456789' });
  });

  it('menghapus spasi dan tanda hubung', () => {
    expect(validateAccountNumber('1234 5678')).toEqual({ valid: true, value: '12345678' });
  });

  it('menolak terlalu pendek atau terlalu panjang', () => {
    expect(validateAccountNumber('12345')).toEqual({ valid: false, error: 'wrong_length' });
    expect(validateAccountNumber('1234567890')).toEqual({ valid: false, error: 'wrong_length' });
  });

  it('menolak huruf dan input kosong', () => {
    expect(validateAccountNumber('1234abcd')).toEqual({ valid: false, error: 'invalid_characters' });
    expect(validateAccountNumber('')).toEqual({ valid: false, error: 'empty' });
    expect(isValidAccountNumber('12345678')).toBe(true);
  });
});
