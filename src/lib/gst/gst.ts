/**
 * Perhitungan GST Australia untuk invoice dan kuota.
 *
 * Aturan desain:
 * - Semua uang disimpan sebagai bilangan bulat dalam SEN (Cents), tidak pernah float.
 * - Pembulatan: half-up (0,5 sen dibulatkan menjauhi nol), konsisten untuk nilai negatif (credit note).
 * - GST dihitung SEKALI pada level invoice (dari total item kena pajak), bukan per baris,
 *   supaya selisih pembulatan tidak menumpuk. Ini praktik umum, tetapi cek ato.gov.au
 *   dan konsultasikan dengan akuntan untuk kebutuhan spesifik.
 */

export type Cents = number;

/** Tarif GST dalam basis point: 1000 = 10,00%. */
export const GST_RATE_BP = 1000;
const BP_DENOMINATOR = 10_000;

export interface Discount {
  type: 'percent' | 'fixed';
  /** percent: 0-100 (maks. 2 desimal). fixed: sen. */
  value: number;
}

export interface LineItem {
  description: string;
  /** Maks. 2 desimal, misalnya 1.5 jam. */
  quantity: number;
  /** Harga satuan dalam sen. Eksklusif atau inklusif GST tergantung priceMode. */
  unitPriceCents: Cents;
  discount?: Discount;
  /** Item bebas GST (GST-free), misalnya sebagian makanan dasar atau layanan kesehatan tertentu. */
  gstFree?: boolean;
}

export type PriceMode = 'exclusive' | 'inclusive';

export interface InvoiceOptions {
  /** Bisnis terdaftar GST? Jika false, tidak ada GST yang dikenakan. */
  gstRegistered: boolean;
  /** Default: 'exclusive' (harga item belum termasuk GST). */
  priceMode?: PriceMode;
}

export interface LineResult {
  /** Jumlah baris setelah diskon. Dalam mode inklusif, sudah termasuk GST (untuk item kena GST). */
  amountCents: Cents;
  taxable: boolean;
}

export interface InvoiceTotals {
  lines: LineResult[];
  /** Total sebelum GST. */
  subtotalCents: Cents;
  gstCents: Cents;
  /** Total yang harus dibayar (subtotal + GST). */
  totalCents: Cents;
  /** Bagian subtotal yang kena GST (tanpa GST). */
  taxableCents: Cents;
  /** Bagian subtotal yang bebas GST atau tidak kena GST. */
  gstFreeCents: Cents;
}

/** Pembagian bilangan bulat dengan pembulatan half-up menjauhi nol. */
export function divRound(n: number, d: number): number {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d <= 0) {
    throw new RangeError(`divRound butuh bilangan bulat aman dan pembagi > 0 (n=${n}, d=${d})`);
  }
  const q = Math.floor((2 * Math.abs(n) + d) / (2 * d));
  if (q === 0) return 0; // hindari -0
  return n < 0 ? -q : q;
}

function assertCents(value: number, label: string): void {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`${label} harus berupa bilangan bulat sen, diterima: ${value}`);
  }
}

/** Ubah angka dengan maks. 2 desimal menjadi bilangan bulat per seratus. */
function toHundredths(value: number, label: string): number {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${label} harus berupa angka, diterima: ${value}`);
  }
  const scaled = value * 100;
  const rounded = Math.round(scaled);
  if (Math.abs(scaled - rounded) > 1e-6) {
    throw new RangeError(`${label} maksimal 2 desimal, diterima: ${value}`);
  }
  return rounded;
}

/** GST yang ditambahkan ke harga eksklusif GST (10%). */
export function addGst(exclusiveCents: Cents): Cents {
  assertCents(exclusiveCents, 'exclusiveCents');
  return divRound(exclusiveCents * GST_RATE_BP, BP_DENOMINATOR);
}

/** Bagian GST di dalam harga inklusif GST (1/11 untuk tarif 10%). */
export function gstFromInclusive(inclusiveCents: Cents): Cents {
  assertCents(inclusiveCents, 'inclusiveCents');
  return divRound(inclusiveCents * GST_RATE_BP, BP_DENOMINATOR + GST_RATE_BP);
}

/** Jumlah satu baris setelah diskon, dalam sen. */
export function calculateLineAmount(item: LineItem): Cents {
  assertCents(item.unitPriceCents, 'unitPriceCents');
  const qtyHundredths = toHundredths(item.quantity, 'quantity');

  const product = qtyHundredths * item.unitPriceCents;
  if (!Number.isSafeInteger(product)) {
    throw new RangeError('Nilai baris terlalu besar');
  }
  const gross = divRound(product, 100);

  let discountCents = 0;
  if (item.discount) {
    const { type, value } = item.discount;
    if (type === 'percent') {
      if (value < 0 || value > 100) {
        throw new RangeError(`Diskon persen harus 0-100, diterima: ${value}`);
      }
      const pctHundredths = toHundredths(value, 'discount.value');
      discountCents = divRound(gross * pctHundredths, BP_DENOMINATOR);
    } else {
      assertCents(value, 'discount.value');
      if (value < 0) {
        throw new RangeError('Diskon tetap tidak boleh negatif');
      }
      if (gross >= 0 && value > gross) {
        throw new RangeError('Diskon tetap tidak boleh melebihi jumlah baris');
      }
      discountCents = value;
    }
  }

  return gross - discountCents;
}

/** Hitung total invoice atau kuota. */
export function calculateInvoice(items: LineItem[], options: InvoiceOptions): InvoiceTotals {
  const priceMode: PriceMode = options.priceMode ?? 'exclusive';

  const lines: LineResult[] = items.map((item) => ({
    amountCents: calculateLineAmount(item),
    taxable: options.gstRegistered && !item.gstFree,
  }));

  const sumAll = lines.reduce((acc, l) => acc + l.amountCents, 0);
  const sumTaxable = lines.reduce((acc, l) => (l.taxable ? acc + l.amountCents : acc), 0);
  const gstFreeCents = sumAll - sumTaxable;

  if (priceMode === 'exclusive') {
    const gstCents = options.gstRegistered ? addGst(sumTaxable) : 0;
    return {
      lines,
      subtotalCents: sumAll,
      gstCents,
      totalCents: sumAll + gstCents,
      taxableCents: sumTaxable,
      gstFreeCents,
    };
  }

  // Mode inklusif: jumlah baris kena GST sudah termasuk GST.
  const gstCents = options.gstRegistered ? gstFromInclusive(sumTaxable) : 0;
  return {
    lines,
    subtotalCents: sumAll - gstCents,
    gstCents,
    totalCents: sumAll,
    taxableCents: sumTaxable - gstCents,
    gstFreeCents,
  };
}

/** Format sen menjadi mata uang AUD, misalnya "$1,234.50". */
export function formatAUD(cents: Cents): string {
  assertCents(cents, 'cents');
  return new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(cents / 100);
}
