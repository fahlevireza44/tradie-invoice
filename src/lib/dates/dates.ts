import type { ISODateString, Invoice } from '../../types';

const ISO_DATE_PREFIX_RE = /^\d{4}-\d{2}-\d{2}/;

function parseDateParts(iso: ISODateString, label: string): { year: number; month: number; day: number } {
  if (!ISO_DATE_PREFIX_RE.test(iso)) {
    throw new RangeError(`${label} harus berformat ISO 8601 (YYYY-MM-DD...), diterima: "${iso}"`);
  }
  const datePart = iso.slice(0, 10);
  const [yStr, mStr, dStr] = datePart.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    throw new RangeError(`${label} bukan tanggal kalender yang valid: "${iso}"`);
  }
  return { year, month, day };
}

function toDateOnly(iso: ISODateString, label: string): string {
  parseDateParts(iso, label);
  return iso.slice(0, 10);
}

/**
 * Menghitung tanggal jatuh tempo (YYYY-MM-DD) dengan menambahkan `paymentTermsDays`
 * ke `issueDate` menggunakan aritmetika kalender UTC agar aman dari DST/zona waktu.
 */
export function calculateDueDate(issueDate: ISODateString, paymentTermsDays: number): ISODateString {
  if (!Number.isSafeInteger(paymentTermsDays) || paymentTermsDays < 0) {
    throw new RangeError(`paymentTermsDays harus bilangan bulat >= 0, diterima: ${paymentTermsDays}`);
  }
  const { year, month, day } = parseDateParts(issueDate, 'issueDate');
  const utc = new Date(Date.UTC(year, month - 1, day + paymentTermsDays));
  return utc.toISOString().slice(0, 10);
}

/**
 * Memformat tanggal ISO 8601 menjadi format Australia `dd/mm/yyyy`.
 */
export function formatAuDate(iso: ISODateString): string {
  const { year, month, day } = parseDateParts(iso, 'date');
  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');
  const yyyy = String(year).padStart(4, '0');
  return `${dd}/${mm}/${yyyy}`;
}

/**
 * Mengembalikan tanggal hari ini dalam format `YYYY-MM-DD` (waktu lokal).
 */
export function todayISODate(now: Date = new Date()): ISODateString {
  const yyyy = String(now.getFullYear()).padStart(4, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Menentukan apakah invoice berstatus terlambat (overdue) pada tanggal `today`.
 *
 * Status overdue tidak disimpan di database; ia diturunkan dari:
 * - `invoice.status === 'sent'`, DAN
 * - tanggal jatuh tempo (`dueDate`) sudah lewat sebelum `today` (perbandingan kalender YYYY-MM-DD).
 */
export function isOverdue(
  invoice: Pick<Invoice, 'status' | 'dueDate'>,
  today: ISODateString,
): boolean {
  if (invoice.status !== 'sent') {
    return false;
  }
  const dueDay = toDateOnly(invoice.dueDate, 'invoice.dueDate');
  const todayDay = toDateOnly(today, 'today');
  return dueDay < todayDay;
}
