/**
 * Fungsi murni penomoran dokumen berurutan (INV-0001, QUO-0001).
 * Tidak bergantung pada database; counter persisten ada di `src/db/counters.ts`.
 */

export type DocumentNumberPrefix = 'INV' | 'QUO';

const DEFAULT_PAD_LENGTH = 4;

/**
 * Memformat angka urut positif menjadi nomor dokumen, mis. `INV-0001`.
 */
export function formatDocumentNumber(
  prefix: DocumentNumberPrefix,
  sequence: number,
  padLength: number = DEFAULT_PAD_LENGTH,
): string {
  if (!Number.isSafeInteger(sequence) || sequence < 1) {
    throw new RangeError(`sequence harus bilangan bulat >= 1, diterima: ${sequence}`);
  }
  return `${prefix}-${String(sequence).padStart(padLength, '0')}`;
}

/**
 * Mengurai nomor dokumen seperti `"INV-0042"` menjadi `{ prefix, sequence }`.
 * Mengembalikan `null` jika format tidak cocok.
 */
export function parseDocumentNumber(
  value: string,
): { prefix: DocumentNumberPrefix; sequence: number } | null {
  const match = /^(INV|QUO)-(\d+)$/.exec(value.trim());
  if (!match) {
    return null;
  }
  const prefix = match[1] as DocumentNumberPrefix;
  const sequence = Number(match[2]);
  if (!Number.isSafeInteger(sequence) || sequence < 1) {
    return null;
  }
  return { prefix, sequence };
}

/**
 * Menghitung nomor berikutnya berdasarkan daftar nomor yang sudah ada untuk `prefix` tertentu.
 * Selalu lebih besar dari nomor maksimum yang ada agar tidak terjadi duplikasi.
 */
export function nextSequentialNumber(
  existingNumbers: readonly string[],
  prefix: DocumentNumberPrefix,
): string {
  let maxSequence = 0;
  for (const num of existingNumbers) {
    const parsed = parseDocumentNumber(num);
    if (parsed && parsed.prefix === prefix && parsed.sequence > maxSequence) {
      maxSequence = parsed.sequence;
    }
  }
  return formatDocumentNumber(prefix, maxSequence + 1);
}
