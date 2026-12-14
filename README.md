# Tradie Invoice

> **Portfolio Summary (English):** An offline-first invoicing and quoting web app built for Australian tradies and small businesses. Features exact integer-cents arithmetic with half-up GST rounding (`10%` exclusive / `1/11` inclusive), ATO-compliant ABN checksum (mod-89) & BSB validation, local-first IndexedDB persistence (Dexie), quote-to-invoice conversion, A4 Tax Invoice PDF printing, JSON backup/restore, PWA offline support, and automated WCAG 2.1 AA accessibility & Playwright E2E tests (`106` unit tests + `10` E2E tests).

Aplikasi invoice dan kuota (quote) untuk tradie dan usaha kecil di Australia, dengan perhitungan GST yang akurat. Proyek portfolio front end.

## Status

Kerangka folder untuk seluruh aplikasi sudah tersedia. File bertanda `TODO` hanya berisi komentar tujuan, dan file test berisi `it.todo(...)` yang menjelaskan apa yang akan diuji.

| Modul | Status |
| --- | --- |
| Perhitungan GST (`src/lib/gst`) | Selesai, 29 unit test + test contoh dokumen |
| Validator ABN, BSB, nomor rekening (`src/lib/validators`) | Selesai, dengan unit test |
| Tipe domain & lapisan data (`src/types`, `src/db`) | Selesai, Dexie/IndexedDB + repository + unit test |
| Tanggal & penomoran (`src/lib/dates`, `src/lib/numbering`) | Selesai, dengan unit test |
| Profil bisnis dan klien (`src/features/business-profile`, `src/features/clients`) | Selesai, dengan unit test |
| Invoice, kuota, konversi, ekspor PDF (`src/features/invoices`, `src/features/quotes`, `src/lib/pdf`) | Selesai, dengan unit test |
| Dashboard ringkas (`src/features/dashboard`) | Selesai, dengan unit test |
| PWA dan mode offline (`public/sw.js`, `src/pwa`) | Selesai, dengan test E2E offline |
| Pengaturan & cadangan JSON (`src/features/settings`, `src/db/backup.ts`) | Selesai, dengan unit test |
| E2E & aksesibilitas WCAG 2.1 AA (`e2e/`) | Selesai, 10 test Playwright + axe-core |
| Laporan GST kuartalan & ekspor CSV | Direncanakan |

## Menjalankan

Butuh Node.js 18 atau lebih baru.

```bash
npm install
npm run dev         # jalankan dev server (Vite)
npm run build       # build produksi ke dist/
npm test            # jalankan unit test
npm run test:watch  # mode watch
npm run typecheck   # cek tipe TypeScript
npm run test:e2e    # jalankan test E2E + WCAG 2.1 AA (Playwright)
```

## Deploy ke Hosting Gratis (Vercel / Netlify / Cloudflare Pages)

Aplikasi ini 100% static/client-side (local-first di IndexedDB), sehingga dapat langsung di-deploy tanpa backend:

- **Build command:** `npm run build`
- **Output directory:** `dist`

## Contoh pemakaian

```ts
import { calculateInvoice, formatAUD } from './src/lib/gst';

const result = calculateInvoice(
  [
    { description: 'Call-out fee', quantity: 1, unitPriceCents: 8_000 },
    {
      description: 'Labour (jam)',
      quantity: 2.5,
      unitPriceCents: 9_500,
      discount: { type: 'percent', value: 10 },
    },
  ],
  { gstRegistered: true },
);

console.log(formatAUD(result.subtotalCents)); // $293.75
console.log(formatAUD(result.gstCents)); // $29.38
console.log(formatAUD(result.totalCents)); // $323.13
```

## Keputusan desain

- **Uang dalam sen (integer)** untuk menghindari error floating point.
- **GST dihitung di level invoice** dengan pembulatan half-up, bukan per baris.
- **Dua mode harga:** eksklusif dan inklusif GST, plus item GST-free dan bisnis tidak terdaftar GST.
- **Dokumentasi dan test saling mengunci:** contoh di `docs/GST-CALCULATIONS.md` diverifikasi oleh `examples.test.ts`.

## Dokumentasi

- [Rumus dan contoh perhitungan GST](docs/GST-CALCULATIONS.md)
- [Validator ABN, BSB, dan nomor rekening](docs/VALIDATORS.md)
- [Model data dan indeks IndexedDB](docs/DATA-MODEL.md)
- [Struktur folder dan urutan pengerjaan](docs/STRUCTURE.md)

## Disclaimer

Proyek ini adalah alat bantu dan bukan pengganti akuntan atau nasihat pajak. Verifikasi aturan GST dan persyaratan *tax invoice* terbaru di ato.gov.au.
