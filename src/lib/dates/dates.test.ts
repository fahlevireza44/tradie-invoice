import { describe, expect, it } from 'vitest';
import { calculateDueDate, formatAuDate, isOverdue } from './dates';

describe('dates', () => {
  describe('calculateDueDate', () => {
    it('menghitung tanggal jatuh tempo termasuk pergantian bulan dan tahun kabisat', () => {
      expect(calculateDueDate('2026-12-01', 14)).toBe('2026-12-15');
      expect(calculateDueDate('2026-12-20', 14)).toBe('2027-01-03');
      expect(calculateDueDate('2024-02-28', 1)).toBe('2024-02-29');
      expect(calculateDueDate('2026-12-12', 0)).toBe('2026-12-12');
    });

    it('menolak paymentTermsDays negatif atau non-integer', () => {
      expect(() => calculateDueDate('2026-12-01', -1)).toThrow(RangeError);
      expect(() => calculateDueDate('2026-12-01', 1.5)).toThrow(RangeError);
    });
  });

  describe('isOverdue', () => {
    it('mengembalikan true jika status sent dan dueDate sudah lewat', () => {
      expect(isOverdue({ status: 'sent', dueDate: '2026-12-01' }, '2026-12-02')).toBe(true);
    });

    it('mengembalikan false pada hari jatuh tempo yang sama', () => {
      expect(isOverdue({ status: 'sent', dueDate: '2026-12-12' }, '2026-12-12')).toBe(false);
    });

    it('mengembalikan false jika dueDate belum lewat', () => {
      expect(isOverdue({ status: 'sent', dueDate: '2026-12-15' }, '2026-12-12')).toBe(false);
    });

    it('mengembalikan false untuk status draft atau paid meski dueDate lewat', () => {
      expect(isOverdue({ status: 'draft', dueDate: '2026-12-01' }, '2026-12-12')).toBe(false);
      expect(isOverdue({ status: 'paid', dueDate: '2026-12-01' }, '2026-12-12')).toBe(false);
    });

    it('mendukung string ISO 8601 lengkap dengan waktu', () => {
      expect(
        isOverdue(
          { status: 'sent', dueDate: '2026-12-11T23:59:59.000Z' },
          '2026-12-12T00:00:00.000Z',
        ),
      ).toBe(true);
      expect(
        isOverdue(
          { status: 'sent', dueDate: '2026-12-12T08:00:00.000Z' },
          '2026-12-12T23:59:59.000Z',
        ),
      ).toBe(false);
    });
  });

  describe('formatAuDate', () => {
    it('memformat tanggal dd/mm/yyyy dari ISO date maupun ISO timestamp', () => {
      expect(formatAuDate('2026-12-05')).toBe('05/12/2026');
      expect(formatAuDate('2026-01-09T14:30:00.000Z')).toBe('09/01/2026');
    });

    it('melempar RangeError untuk tanggal tidak valid', () => {
      expect(() => formatAuDate('2026-02-30')).toThrow(RangeError);
      expect(() => formatAuDate('not-a-date')).toThrow(RangeError);
    });
  });
});
