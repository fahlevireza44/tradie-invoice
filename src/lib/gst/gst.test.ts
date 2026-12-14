import { describe, expect, it } from 'vitest';
import {
  addGst,
  calculateInvoice,
  calculateLineAmount,
  divRound,
  formatAUD,
  gstFromInclusive,
  type LineItem,
} from './gst';

const item = (overrides: Partial<LineItem> = {}): LineItem => ({
  description: 'Jasa',
  quantity: 1,
  unitPriceCents: 10_000,
  ...overrides,
});

describe('divRound', () => {
  it('membulatkan half-up', () => {
    expect(divRound(5, 2)).toBe(3);
    expect(divRound(4, 3)).toBe(1);
    expect(divRound(1, 3)).toBe(0);
  });

  it('simetris untuk nilai negatif (credit note)', () => {
    expect(divRound(-5, 2)).toBe(-3);
    expect(divRound(-4, 3)).toBe(-1);
  });

  it('tidak menghasilkan -0', () => {
    expect(Object.is(divRound(-1, 3), 0)).toBe(true);
  });

  it('menolak input tidak valid', () => {
    expect(() => divRound(1.5, 2)).toThrow(RangeError);
    expect(() => divRound(1, 0)).toThrow(RangeError);
  });
});

describe('addGst', () => {
  it('menambah 10%', () => {
    expect(addGst(10_000)).toBe(1_000);
    expect(addGst(0)).toBe(0);
  });

  it('membulatkan setengah sen ke atas', () => {
    expect(addGst(1)).toBe(0); // 0,1 sen
    expect(addGst(5)).toBe(1); // 0,5 sen
    expect(addGst(15)).toBe(2); // 1,5 sen
    expect(addGst(14)).toBe(1); // 1,4 sen
  });

  it('mendukung nilai negatif', () => {
    expect(addGst(-15)).toBe(-2);
  });
});

describe('gstFromInclusive', () => {
  it('mengambil 1/11 dari harga inklusif', () => {
    expect(gstFromInclusive(11_000)).toBe(1_000);
    expect(gstFromInclusive(110)).toBe(10);
  });

  it('membulatkan dengan benar', () => {
    expect(gstFromInclusive(5)).toBe(0); // 0,4545
    expect(gstFromInclusive(6)).toBe(1); // 0,5454
  });

  it('konsisten dengan addGst untuk semua nilai (round trip)', () => {
    for (let ex = 0; ex <= 5_000; ex++) {
      const gst = addGst(ex);
      expect(gstFromInclusive(ex + gst)).toBe(gst);
    }
  });
});

describe('calculateLineAmount', () => {
  it('mengalikan jumlah dan harga satuan', () => {
    expect(calculateLineAmount(item({ quantity: 2, unitPriceCents: 5_000 }))).toBe(10_000);
  });

  it('mendukung jumlah desimal (jam kerja)', () => {
    expect(calculateLineAmount(item({ quantity: 1.5, unitPriceCents: 9_000 }))).toBe(13_500);
  });

  it('tidak terkena error floating point pada desimal', () => {
    expect(calculateLineAmount(item({ quantity: 1.15, unitPriceCents: 1_000 }))).toBe(1_150);
    expect(calculateLineAmount(item({ quantity: 0.07, unitPriceCents: 10_000 }))).toBe(700);
  });

  it('menerapkan diskon persen', () => {
    const amount = calculateLineAmount(item({ discount: { type: 'percent', value: 10 } }));
    expect(amount).toBe(9_000);
  });

  it('membulatkan diskon persen pecahan', () => {
    // 33,33% dari 1000 sen = 333,3 -> 333
    const amount = calculateLineAmount(
      item({ unitPriceCents: 1_000, discount: { type: 'percent', value: 33.33 } }),
    );
    expect(amount).toBe(667);
  });

  it('menerapkan diskon tetap', () => {
    const amount = calculateLineAmount(item({ discount: { type: 'fixed', value: 500 } }));
    expect(amount).toBe(9_500);
  });

  it('menolak input tidak valid', () => {
    expect(() => calculateLineAmount(item({ quantity: 1.234 }))).toThrow(RangeError);
    expect(() => calculateLineAmount(item({ quantity: Number.NaN }))).toThrow(RangeError);
    expect(() => calculateLineAmount(item({ unitPriceCents: 10.5 }))).toThrow(RangeError);
    expect(() =>
      calculateLineAmount(item({ discount: { type: 'percent', value: 101 } })),
    ).toThrow(RangeError);
    expect(() =>
      calculateLineAmount(item({ discount: { type: 'fixed', value: 10_001 } })),
    ).toThrow(RangeError);
    expect(() =>
      calculateLineAmount(item({ discount: { type: 'fixed', value: -1 } })),
    ).toThrow(RangeError);
  });
});

describe('calculateInvoice (harga eksklusif GST)', () => {
  it('menghitung satu item kena GST', () => {
    const r = calculateInvoice([item()], { gstRegistered: true });
    expect(r.subtotalCents).toBe(10_000);
    expect(r.gstCents).toBe(1_000);
    expect(r.totalCents).toBe(11_000);
    expect(r.taxableCents).toBe(10_000);
    expect(r.gstFreeCents).toBe(0);
  });

  it('memisahkan item GST-free dari GST', () => {
    const r = calculateInvoice(
      [item(), item({ description: 'Bebas GST', unitPriceCents: 5_000, gstFree: true })],
      { gstRegistered: true },
    );
    expect(r.subtotalCents).toBe(15_000);
    expect(r.gstCents).toBe(1_000);
    expect(r.totalCents).toBe(16_000);
    expect(r.taxableCents).toBe(10_000);
    expect(r.gstFreeCents).toBe(5_000);
  });

  it('tidak mengenakan GST jika bisnis tidak terdaftar GST', () => {
    const r = calculateInvoice([item(), item({ unitPriceCents: 2_500 })], { gstRegistered: false });
    expect(r.gstCents).toBe(0);
    expect(r.subtotalCents).toBe(12_500);
    expect(r.totalCents).toBe(12_500);
    expect(r.taxableCents).toBe(0);
    expect(r.gstFreeCents).toBe(12_500);
  });

  it('menghitung GST pada level invoice, bukan per baris', () => {
    // Tiga baris Rp... eh $0,15: GST per baris = 2 sen x 3 = 6 sen,
    // tetapi GST invoice = 4,5 sen -> 5 sen.
    const lines = [1, 2, 3].map(() => item({ unitPriceCents: 15 }));
    const r = calculateInvoice(lines, { gstRegistered: true });
    expect(r.subtotalCents).toBe(45);
    expect(r.gstCents).toBe(5);
    expect(r.totalCents).toBe(50);
  });

  it('menerapkan diskon sebelum GST', () => {
    const r = calculateInvoice([item({ discount: { type: 'percent', value: 10 } })], {
      gstRegistered: true,
    });
    expect(r.subtotalCents).toBe(9_000);
    expect(r.gstCents).toBe(900);
    expect(r.totalCents).toBe(9_900);
  });

  it('menangani invoice kosong', () => {
    const r = calculateInvoice([], { gstRegistered: true });
    expect(r).toEqual({
      lines: [],
      subtotalCents: 0,
      gstCents: 0,
      totalCents: 0,
      taxableCents: 0,
      gstFreeCents: 0,
    });
  });

  it('mendukung credit note (nilai negatif)', () => {
    const r = calculateInvoice([item({ unitPriceCents: -10_000 })], { gstRegistered: true });
    expect(r.subtotalCents).toBe(-10_000);
    expect(r.gstCents).toBe(-1_000);
    expect(r.totalCents).toBe(-11_000);
  });
});

describe('calculateInvoice (harga inklusif GST)', () => {
  it('memecah total inklusif menjadi subtotal dan GST', () => {
    const r = calculateInvoice([item({ unitPriceCents: 11_000 })], {
      gstRegistered: true,
      priceMode: 'inclusive',
    });
    expect(r.totalCents).toBe(11_000);
    expect(r.gstCents).toBe(1_000);
    expect(r.subtotalCents).toBe(10_000);
    expect(r.taxableCents).toBe(10_000);
  });

  it('item GST-free tidak ikut dipecah', () => {
    const r = calculateInvoice(
      [item({ unitPriceCents: 11_000 }), item({ unitPriceCents: 5_000, gstFree: true })],
      { gstRegistered: true, priceMode: 'inclusive' },
    );
    expect(r.totalCents).toBe(16_000);
    expect(r.gstCents).toBe(1_000);
    expect(r.subtotalCents).toBe(15_000);
    expect(r.gstFreeCents).toBe(5_000);
  });

  it('bisnis tidak terdaftar GST: tidak ada GST', () => {
    const r = calculateInvoice([item({ unitPriceCents: 11_000 })], {
      gstRegistered: false,
      priceMode: 'inclusive',
    });
    expect(r.gstCents).toBe(0);
    expect(r.subtotalCents).toBe(11_000);
    expect(r.totalCents).toBe(11_000);
  });
});

describe('invarian', () => {
  it('subtotal + GST selalu sama dengan total di kedua mode', () => {
    for (let cents = 0; cents <= 2_000; cents += 7) {
      for (const priceMode of ['exclusive', 'inclusive'] as const) {
        const r = calculateInvoice(
          [item({ unitPriceCents: cents }), item({ unitPriceCents: cents + 3, gstFree: true })],
          { gstRegistered: true, priceMode },
        );
        expect(r.subtotalCents + r.gstCents).toBe(r.totalCents);
        expect(r.taxableCents + r.gstFreeCents).toBe(r.subtotalCents);
      }
    }
  });
});

describe('formatAUD', () => {
  it('memformat sen sebagai dolar Australia', () => {
    expect(formatAUD(123_456)).toContain('1,234.56');
    expect(formatAUD(5)).toContain('0.05');
  });
});
