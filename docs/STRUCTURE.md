# Struktur Folder

Ini struktur lengkap seluruh aplikasi. Hanya `src/lib/gst` dan `src/lib/validators` yang sudah diimplementasikan. File lain adalah **kerangka**: setiap file `.ts` atau `.tsx` berisi komentar tujuan dan penanda `Status: TODO`, sedangkan file `*.test.ts` berisi daftar `it.todo(...)` yang menjelaskan apa yang akan diuji (muncul sebagai "todo" di Vitest, bukan sebagai kegagalan).

Legenda: **[SELESAI]** sudah diimplementasikan dan diuji, **[KERANGKA]** baru berisi komentar tujuan dan TODO.

```
tradie-invoice/
├── README.md                          Ringkasan, status, cara menjalankan
├── package.json                       Skrip dan dependensi (vitest, typescript)
├── tsconfig.json                      TypeScript strict, mendukung .ts dan .tsx
├── index.html                         Halaman HTML dasar (entry untuk bundler)
├── playwright.config.ts               [SELESAI] Konfigurasi test end-to-end (Playwright)
├── .gitignore
│
├── .github/
│   └── workflows/
│       └── ci.yml                     CI: typecheck dan unit test di setiap push dan PR
│
├── docs/
│   ├── STRUCTURE.md                   Dokumen ini
│   ├── DATA-MODEL.md                  Entitas domain, relasi, dan indeks IndexedDB
│   ├── DECISIONS.md                   Catatan keputusan teknis
│   ├── GST-CALCULATIONS.md            Rumus dan contoh hitungan GST
│   └── VALIDATORS.md                  Algoritma ABN, aturan BSB dan rekening
│
├── public/                            Aset statis
│   ├── manifest.webmanifest           Manifest PWA (ikon belum ditambahkan)
│   └── icons/                         Tempat ikon PWA (192px dan 512px)
│
├── e2e/                               [SELESAI] Test end-to-end (Playwright + axe-core)
│   ├── create-invoice.e2e.ts          Buat klien, buat invoice, konversi kuota
│   ├── offline-mode.e2e.ts            Mode offline PWA (Service Worker + IndexedDB)
│   └── accessibility.e2e.ts           Pemeriksaan aksesibilitas otomatis (WCAG 2.1 AA)
│
└── src/
    ├── app/                           [SELESAI] Rangkaian aplikasi
    │   ├── main.tsx                   Entry point
    │   ├── App.tsx                    Komponen root dan overview
    │   ├── routes.tsx                 Definisi rute hash (#/, #/business-profile, #/clients)
    │   └── providers.tsx              Provider (seed IndexedDB dan toast)
    │
    ├── types/                         [SELESAI] Tipe domain bersama
    │   ├── common.ts                  EntityId, ISODateString, Timestamps, Address
    │   ├── business-profile.ts        BusinessProfile, BankAccount
    │   ├── client.ts                  Client
    │   ├── quote.ts                   Quote, QuoteStatus
    │   ├── invoice.ts                 Invoice, InvoiceStatus ('draft' | 'sent' | 'paid'; overdue diturunkan)
    │   ├── item-template.ts           ItemTemplate
    │   └── index.ts
    │
    ├── db/                            [SELESAI] Lapisan data lokal (Dexie / IndexedDB)
    │   ├── database.ts                Instance Dexie dan tabel
    │   ├── schema.ts                  Skema v1, indeks, komentar migrasi
    │   ├── counters.ts                nextNumber('invoice' | 'quote') atomik
    │   ├── seed.ts                    Data demo
    │   ├── index.ts
    │   ├── repositories/
    │   │   ├── base.ts                Helper CRUD bersama
    │   │   ├── business-profile.repository.ts
    │   │   ├── client.repository.ts
    │   │   ├── quote.repository.ts
    │   │   ├── invoice.repository.ts
    │   │   ├── invoice.repository.test.ts   Test CRUD, filter status, klien, rentang tanggal
    │   │   ├── item-template.repository.ts
    │   │   └── index.ts
    │   └── sync/
    │       ├── sync-queue.ts          [KERANGKA] Antrean perubahan saat offline
    │       ├── sync-engine.ts         [KERANGKA] Sinkronisasi saat kembali online
    │       └── index.ts
    │
    ├── lib/                           Logika murni tanpa UI
    │   ├── gst/                       [SELESAI]
    │   │   ├── gst.ts                 divRound, addGst, calculateInvoice, formatAUD, dll.
    │   │   ├── gst.test.ts            29 test
    │   │   ├── examples.test.ts       14 test, memverifikasi contoh di dokumen
    │   │   └── index.ts
    │   ├── validators/                [SELESAI]
    │   │   ├── common.ts              Tipe hasil dan kode galat, extractDigits
    │   │   ├── abn.ts                 validateAbn, isValidAbn, formatAbn
    │   │   ├── abn.test.ts            11 test
    │   │   ├── bank.ts                validateBsb, formatBsb, validateAccountNumber
    │   │   ├── bank.test.ts           11 test
    │   │   └── index.ts
    │   ├── dates/                     [SELESAI] Jatuh tempo, overdue, format tanggal AU
    │   │   ├── dates.ts
    │   │   ├── dates.test.ts
    │   │   └── index.ts
    │   ├── numbering/                 [SELESAI] Nomor invoice dan kuota berurutan
    │   │   ├── invoice-numbering.ts
    │   │   ├── invoice-numbering.test.ts
    │   │   └── index.ts
    │   ├── pdf/                       [SELESAI] Template cetak/PDF A4 (Tax Invoice & Quote)
    │   │   ├── invoice-pdf.tsx
    │   │   ├── quote-pdf.tsx
    │   │   └── index.ts
    │   ├── csv/                       [KERANGKA] Ekspor CSV
    │   │   ├── export-csv.ts
    │   │   ├── export-csv.test.ts
    │   │   └── index.ts
    │   └── ids.ts                     [KERANGKA] Pembuat ID unik
    │
    ├── features/                      Satu folder per fitur (halaman, skema, service, komponen)
    │   ├── business-profile/          [SELESAI] Profil bisnis, ABN, status GST, rekening bank
    │   │   ├── BusinessProfilePage.tsx
    │   │   ├── business-profile.schema.ts
    │   │   ├── business-profile.service.ts
    │   │   ├── business-profile.service.test.ts
    │   │   └── components/            BusinessProfileForm.tsx, LogoUpload.tsx
    │   ├── clients/                   [SELESAI] Manajemen klien
    │   │   ├── ClientsPage.tsx
    │   │   ├── client.schema.ts
    │   │   ├── client.service.ts
    │   │   ├── client.service.test.ts
    │   │   └── components/            ClientForm.tsx, ClientList.tsx, ClientPicker.tsx
    │   ├── quotes/                    [SELESAI] Kuota dan konversi ke invoice
    │   │   ├── QuotesPage.tsx
    │   │   ├── quote.schema.ts
    │   │   ├── quote.service.ts
    │   │   ├── quote.service.test.ts
    │   │   └── components/            QuoteForm.tsx, QuoteStatusBadge.tsx, ConvertToInvoiceButton.tsx
    │   ├── invoices/                  [SELESAI] Invoice, tax invoice, PDF
    │   │   ├── InvoicesPage.tsx
    │   │   ├── invoice.schema.ts
    │   │   ├── invoice.service.ts
    │   │   ├── invoice.service.test.ts
    │   │   └── components/            InvoiceForm.tsx, LineItemsEditor.tsx, TotalsSummary.tsx,
    │   │                              InvoiceStatusBadge.tsx, InvoicePdfButton.tsx
    │   ├── item-templates/            Template item yang sering dipakai
    │   │   ├── ItemTemplatesPage.tsx
    │   │   ├── item-template.schema.ts
    │   │   ├── item-template.service.ts
    │   │   ├── item-template.service.test.ts
    │   │   └── components/            ItemTemplateForm.tsx, ItemTemplatePicker.tsx
    │   ├── dashboard/                 [SELESAI] Tagihan belum dibayar, terlambat, pendapatan
    │   │   ├── DashboardPage.tsx
    │   │   ├── dashboard.service.ts
    │   │   ├── dashboard.service.test.ts
    │   │   └── components/            StatCard.tsx, OverdueList.tsx
    │   ├── reports/                   Laporan GST per kuartal, ekspor CSV
    │   │   ├── GstReportPage.tsx
    │   │   ├── gst-report.service.ts
    │   │   ├── gst-report.service.test.ts
    │   │   └── components/            QuarterPicker.tsx, GstSummaryTable.tsx
    │   └── settings/                  [SELESAI] Status offline dan cadangan data JSON
    │       ├── SettingsPage.tsx
    │       └── components/            ThemeToggle.tsx, DataBackup.tsx
    │
    ├── components/                    Komponen bersama (bukan milik satu fitur)
    │   ├── ui/                        Button, Input, Select, FormField, Modal, Toast,
    │   │                              DataTable, EmptyState, index.ts
    │   └── layout/                    AppShell, Sidebar, BottomNav, PageHeader
    │
    ├── hooks/                         useOnlineStatus [SELESAI], useTheme, useDebounce, useInstallPrompt
    ├── styles/
    │   └── globals.css                Gaya global dan token desain
    ├── pwa/                           [SELESAI] Service worker + registrasi
    │   ├── service-worker.ts          Konstanta cache aset offline
    │   └── register-sw.ts             Pendaftaran service worker (/sw.js)
    └── test/
        ├── setup.ts                   Setup test (mis. fake-indexeddb)
        └── fixtures/                  Data contoh: business-profile.ts, clients.ts, invoices.ts
```

## Prinsip pengelompokan

- **`lib/`** hanya berisi fungsi murni tanpa ketergantungan ke UI, jadi logika keuangan mudah diuji dan dipakai ulang.
- **`features/`** mengelompokkan kode per fitur (halaman, skema, service, komponen, test), bukan per jenis file. Satu fitur bisa dikerjakan atau dihapus tanpa menyentuh yang lain.
- **`types/`** menjadi satu sumber kebenaran untuk bentuk data. `db/`, `features/`, dan `lib/pdf/` sama-sama mengacu ke sini.
- **`db/`** memisahkan akses data lewat repository, sehingga penyimpanan lokal bisa diganti dengan backend nanti tanpa mengubah UI.
- **`components/`** hanya untuk komponen generik. Komponen khusus fitur tinggal di folder fiturnya.
- **`*.service.ts`** berisi aturan bisnis fitur dan memakai `lib/gst` serta `lib/validators`, sehingga UI tetap tipis.

## File yang sengaja belum dibuat

Ini muncul saat bundler dan dependensi UI ditambahkan: `vite.config.ts` (atau konfigurasi Next.js), `vitest.config.ts` jika perlu pengaturan khusus, konfigurasi ESLint dan Prettier, serta ikon PWA di `public/icons/`.

## Urutan pengerjaan yang disarankan

1. `lib/gst` dan `lib/validators` (selesai)
2. `types/` dan `db/` (skema data dan repository)
3. `lib/dates` dan `lib/numbering`
4. `features/business-profile` dan `features/clients`
5. `features/invoices`, lalu `features/quotes` dan konversi kuota ke invoice
6. `lib/pdf` dan `lib/csv`
7. PWA dan mode offline (`pwa/`, `db/sync/`)
8. `features/dashboard`, `features/reports`, `features/item-templates`, `features/settings`
9. Test end-to-end (`e2e/`) dan pemeriksaan aksesibilitas
