import { describe, expect, it } from 'vitest';
import { formatAbn, isValidAbn, validateAbn } from './abn';

// ABN contoh yang lolos checksum (jumlah berbobot habis dibagi 89).
const VALID_ABN = '51824753556';
const VALID_ABN_2 = '33102417032';

describe('validateAbn: ABN valid', () => {
  it('menerima 11 digit yang lolos checksum', () => {
    expect(validateAbn(VALID_ABN)).toEqual({ valid: true, value: VALID_ABN });
    expect(validateAbn(VALID_ABN_2)).toEqual({ valid: true, value: VALID_ABN_2 });
  });

  it('menerima spasi dan tanda hubung, lalu menormalkannya', () => {
    expect(validateAbn('51 824 753 556')).toEqual({ valid: true, value: VALID_ABN });
    expect(validateAbn('51-824-753-556')).toEqual({ valid: true, value: VALID_ABN });
    expect(validateAbn('  33 102 417 032  ')).toEqual({ valid: true, value: VALID_ABN_2 });
  });
});

describe('validateAbn: ABN tidak valid', () => {
  it('menolak checksum yang salah', () => {
    expect(validateAbn('51824753557')).toEqual({ valid: false, error: 'bad_checksum' });
  });

  it('menolak jumlah digit yang salah', () => {
    expect(validateAbn('5182475355')).toEqual({ valid: false, error: 'wrong_length' }); // 10
    expect(validateAbn('518247535567')).toEqual({ valid: false, error: 'wrong_length' }); // 12
  });

  it('menolak karakter selain angka', () => {
    expect(validateAbn('51 824 753 55A')).toEqual({ valid: false, error: 'invalid_characters' });
    expect(validateAbn('ABN 51824753556')).toEqual({ valid: false, error: 'invalid_characters' });
  });

  it('menolak angka non-ASCII (lebar penuh)', () => {
    expect(validateAbn('５１８２４７５３５５６')).toEqual({
      valid: false,
      error: 'invalid_characters',
    });
  });

  it('menolak input kosong', () => {
    expect(validateAbn('')).toEqual({ valid: false, error: 'empty' });
    expect(validateAbn('   ')).toEqual({ valid: false, error: 'empty' });
    expect(validateAbn(' - - ')).toEqual({ valid: false, error: 'empty' });
  });
});

describe('validateAbn: kemampuan mendeteksi salah ketik', () => {
  it('mendeteksi perubahan satu digit di posisi mana pun', () => {
    for (let pos = 0; pos < VALID_ABN.length; pos++) {
      for (let digit = 0; digit <= 9; digit++) {
        if (String(digit) === VALID_ABN[pos]) continue;
        const mutated = VALID_ABN.slice(0, pos) + digit + VALID_ABN.slice(pos + 1);
        expect(isValidAbn(mutated), `posisi ${pos} -> ${digit}`).toBe(false);
      }
    }
  });

  it('mendeteksi dua digit bersebelahan yang tertukar', () => {
    for (let pos = 0; pos < VALID_ABN.length - 1; pos++) {
      const chars = VALID_ABN.split('');
      const a = chars[pos];
      const b = chars[pos + 1];
      if (a === undefined || b === undefined || a === b) continue;
      chars[pos] = b;
      chars[pos + 1] = a;
      expect(isValidAbn(chars.join('')), `tukar posisi ${pos}`).toBe(false);
    }
  });
});

describe('formatAbn', () => {
  it('memformat 11 digit sebagai XX XXX XXX XXX', () => {
    expect(formatAbn('51824753556')).toBe('51 824 753 556');
    expect(formatAbn('51-824-753-556')).toBe('51 824 753 556');
  });

  it('mengembalikan input apa adanya jika bukan 11 digit', () => {
    expect(formatAbn('5182')).toBe('5182');
    expect(formatAbn('abc')).toBe('abc');
  });
});
