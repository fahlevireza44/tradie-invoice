import { describe, expect, it } from 'vitest';
import {
  formatDocumentNumber,
  nextSequentialNumber,
  parseDocumentNumber,
} from './invoice-numbering';

describe('invoice-numbering', () => {
  it('menghasilkan nomor berurutan', () => {
    expect(formatDocumentNumber('INV', 1)).toBe('INV-0001');
    expect(formatDocumentNumber('QUO', 42)).toBe('QUO-0042');
    expect(formatDocumentNumber('INV', 10000)).toBe('INV-10000');

    expect(nextSequentialNumber([], 'INV')).toBe('INV-0001');
    expect(nextSequentialNumber(['INV-0001', 'INV-0002'], 'INV')).toBe('INV-0003');
    expect(nextSequentialNumber(['INV-0001', 'QUO-0009'], 'INV')).toBe('INV-0002');
  });

  it('tidak menghasilkan nomor ganda meski ada nomor yang terlewat atau acak', () => {
    const existing = ['INV-0005', 'INV-0002', 'INV-0010'];
    const next = nextSequentialNumber(existing, 'INV');
    expect(next).toBe('INV-0011');
    expect(existing).not.toContain(next);

    expect(parseDocumentNumber('QUO-0007')).toEqual({ prefix: 'QUO', sequence: 7 });
    expect(parseDocumentNumber('INVALID')).toBeNull();
  });
});
