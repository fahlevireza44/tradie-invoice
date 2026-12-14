/**
 * Contoh hitungan yang tertulis di docs/GST-CALCULATIONS.md.
 * Jika angka di dokumen berubah, test ini harus ikut diperbarui (dan sebaliknya).
 */
import { describe, expect, it } from 'vitest';
import { addGst, calculateInvoice, gstFromInclusive, type LineItem } from './gst';

const tradieItems: LineItem[] = [
  { description: 'Call-out fee', quantity: 1, unitPriceCents: 8_000 },
  {
    description: 'Labour (jam)',
    quantity: 2.5,
    unitPriceCents: 9_500,
    discount: { type: 'percent', value: 10 },
  },
  { description: 'Copper pipe (m)', quantity: 3, unitPriceCents: 1_240 },
];

describe('Contoh 1: kuota tradie (harga eksklusif GST)', () => {
  it('menghitung tiap baris', () => {
    const r = calculateInvoice(tradieItems, { gstRegistered: true });
    expect(r.lines.map((l) => l.amountCents)).toEqual([8_000, 21_375, 3_720]);
  });

  it('menghitung subtotal, GST, dan total', () => {
    const r = calculateInvoice(tradieItems, { gstRegistered: true });
    expect(r.subtotalCents).toBe(33_095); // $330.95
    expect(r.gstCents).toBe(3_310); // $33.095 dibulatkan ke $33.10
    expect(r.totalCents).toBe(36_405); // $364.05
  });
});

describe('Contoh 2: memecah total inklusif GST', () => {
  it('total $364.05 dipecah kembali menjadi $330.95 + $33.10', () => {
    const r = calculateInvoice([{ description: 'Total', quantity: 1, unitPriceCents: 36_405 }], {
      gstRegistered: true,
      priceMode: 'inclusive',
    });
    expect(r.totalCents).toBe(36_405);
    expect(r.gstCents).toBe(3_310);
    expect(r.subtotalCents).toBe(33_095);
  });
});

describe('Contoh 3: GST level invoice vs per baris', () => {
  it('tiga baris 15 sen: per baris 6 sen, level invoice 5 sen', () => {
    const perLine = 3 * addGst(15);
    expect(perLine).toBe(6);

    const lines: LineItem[] = [1, 2, 3].map((n) => ({
      description: `Item ${n}`,
      quantity: 1,
      unitPriceCents: 15,
    }));
    const r = calculateInvoice(lines, { gstRegistered: true });
    expect(r.gstCents).toBe(5);
  });
});

describe('Contoh 4: campuran kena GST dan bebas GST', () => {
  it('$100 kena GST + $50 GST-free = $160 total', () => {
    const r = calculateInvoice(
      [
        { description: 'Jasa', quantity: 1, unitPriceCents: 10_000 },
        { description: 'Bebas GST', quantity: 1, unitPriceCents: 5_000, gstFree: true },
      ],
      { gstRegistered: true },
    );
    expect(r.subtotalCents).toBe(15_000);
    expect(r.gstCents).toBe(1_000);
    expect(r.totalCents).toBe(16_000);
    expect(r.taxableCents).toBe(10_000);
    expect(r.gstFreeCents).toBe(5_000);
  });
});

describe('Contoh 5: bisnis tidak terdaftar GST', () => {
  it('tidak ada GST sama sekali', () => {
    const r = calculateInvoice(tradieItems, { gstRegistered: false });
    expect(r.gstCents).toBe(0);
    expect(r.totalCents).toBe(33_095);
  });
});

describe('Contoh di README', () => {
  it('call-out fee + labour dengan diskon 10%', () => {
    const r = calculateInvoice(tradieItems.slice(0, 2), { gstRegistered: true });
    expect(r.subtotalCents).toBe(29_375); // $293.75
    expect(r.gstCents).toBe(2_938); // $29.375 -> $29.38
    expect(r.totalCents).toBe(32_313); // $323.13
  });
});

describe('Tabel pembulatan di dokumen', () => {
  it.each([
    [1, 0, 0],
    [4, 0, 0],
    [5, 1, 0],
    [14, 1, 1],
    [15, 2, 1],
    [25, 3, 2],
    [10_000, 1_000, 909],
  ])('addGst(%i) = %i dan gstFromInclusive(%i) = %i', (cents, expectedAdd, expectedIncl) => {
    expect(addGst(cents)).toBe(expectedAdd);
    expect(gstFromInclusive(cents)).toBe(expectedIncl);
  });
});
