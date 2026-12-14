# Model Data (`src/types/` dan `src/db/`)

Dokumen ini merangkum entitas domain, field, relasi, indeks IndexedDB (Dexie), dan alasan desain penyimpanan.

## 1. Entitas dan Field

### `BusinessProfile` (singleton)

Menyimpan identitas usaha tradie. Hanya ada satu rekaman dengan `id` tetap `'business-profile'`.

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `'business-profile'` | ID tetap singleton |
| `businessName` | `string` | Nama resmi usaha |
| `tradingName?` | `string` | Nama dagang (opsional) |
| `abn` | `string` | 11 digit ABN ternormalisasi (tanpa spasi/tanda hubung) |
| `gstRegistered` | `boolean` | Status pendaftaran GST usaha |
| `address` | `Address` | `{ line1, line2?, suburb, state, postcode }` |
| `email` | `string` | Email bisnis |
| `phone` | `string` | Nomor telepon bisnis |
| `bankAccount` | `BankAccount` | `{ accountName, bsb, accountNumber }` (digit ternormalisasi) |
| `logoDataUrl?` | `string` | Logo usaha dalam format Data URL (opsional) |
| `defaultPaymentTermsDays` | `number` | Jatuh tempo default (hari) |
| `defaultNotes?` | `string` | Catatan default pada kuota/invoice |
| `createdAt`, `updatedAt` | `ISODateString` | Stempel waktu otomatis |

### `Client`

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `EntityId` | UUID v4 |
| `name` | `string` | Nama klien atau perusahaan |
| `email?` | `string` | Email klien |
| `phone?` | `string` | Nomor telepon klien |
| `address?` | `Address` | Alamat pos Australia |
| `abn?` | `string` | 11 digit ABN ternormalisasi (opsional) |
| `notes?` | `string` | Catatan internal |
| `createdAt`, `updatedAt` | `ISODateString` | Stempel waktu otomatis |

### `Quote`

Status: `'draft' | 'sent' | 'accepted' | 'rejected'`.

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `EntityId` | UUID v4 |
| `number` | `string` | Nomor berurutan, mis. `"QUO-0001"` |
| `clientId` | `EntityId` | Referensi ke `Client.id` |
| `issueDate` | `ISODateString` | Tanggal terbit |
| `validUntil` | `ISODateString` | Batas berlaku kuota |
| `status` | `QuoteStatus` | Status kuota |
| `items` | `LineItem[]` | Baris item (dari `src/lib/gst`) |
| `priceMode` | `PriceMode` | `'exclusive' \| 'inclusive'` |
| `gstRegistered` | `boolean` | Snapshot status GST saat dibuat |
| `totals` | `InvoiceTotals` | Snapshot hasil `calculateInvoice` |
| `notes?` | `string` | Catatan untuk klien |
| `convertedInvoiceId?` | `EntityId` | Referensi ke `Invoice.id` jika dikonversi |
| `createdAt`, `updatedAt` | `ISODateString` | Stempel waktu otomatis |

### `Invoice`

Status tersimpan: `'draft' | 'sent' | 'paid'`. Status `'overdue'` **tidak disimpan**, melainkan diturunkan secara dinamis lewat `isOverdue(invoice, today)` di `src/lib/dates/dates.ts`.

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `EntityId` | UUID v4 |
| `number` | `string` | Nomor berurutan, mis. `"INV-0001"` |
| `clientId` | `EntityId` | Referensi ke `Client.id` |
| `quoteId?` | `EntityId` | Referensi ke `Quote.id` asal (jika hasil konversi) |
| `issueDate` | `ISODateString` | Tanggal terbit |
| `dueDate` | `ISODateString` | Tanggal jatuh tempo |
| `status` | `InvoiceStatus` | `'draft' \| 'sent' \| 'paid'` |
| `paidDate?` | `ISODateString` | Tanggal pembayaran diterima |
| `items` | `LineItem[]` | Baris item (dari `src/lib/gst`) |
| `priceMode` | `PriceMode` | `'exclusive' \| 'inclusive'` |
| `gstRegistered` | `boolean` | Snapshot status GST saat dibuat |
| `totals` | `InvoiceTotals` | Snapshot hasil `calculateInvoice` |
| `notes?` | `string` | Catatan untuk klien |
| `createdAt`, `updatedAt` | `ISODateString` | Stempel waktu otomatis |

### `ItemTemplate`

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `EntityId` | UUID v4 |
| `name` | `string` | Nama singkat template |
| `description` | `string` | Deskripsi baris item |
| `unitPriceCents` | `Cents` | Harga satuan (integer sen) |
| `defaultQuantity?` | `number` | Kuantitas bawaan |
| `gstFree` | `boolean` | Penanda item bebas GST |
| `unit?` | `string` | Satuan, mis. `"hour"`, `"m"`, `"visit"` |
| `createdAt`, `updatedAt` | `ISODateString` | Stempel waktu otomatis |

### `CounterRecord` (`counters`)

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `'invoice' \| 'quote'` | Jenis penghitung |
| `value` | `number` | Nilai terakhir yang dipakai |

## 2. Relasi

```
Client (1) ──< (N) Quote (0..1) ──> (0..1) Invoice
  │                                          ▲
  └────────────────── (1) ──< (N) ───────────┘
```

- Satu `Client` dapat memiliki banyak `Quote` dan banyak `Invoice` melalui `clientId`.
- Satu `Quote` dapat dikonversi menjadi satu `Invoice` (`Quote.convertedInvoiceId` menunjuk ke `Invoice.id`, dan `Invoice.quoteId` menunjuk balik ke `Quote.id`).

## 3. Indeks Dexie (Versi 1)

| Tabel | Indeks |
| --- | --- |
| `businessProfile` | `id` |
| `clients` | `id, name, createdAt` |
| `quotes` | `id, number, clientId, status, issueDate` |
| `invoices` | `id, number, clientId, status, dueDate, issueDate` |
| `itemTemplates` | `id, name` |
| `counters` | `id` |

## 4. Alasan Snapshot `totals` dan `gstRegistered`

`Quote` dan `Invoice` menyimpan `gstRegistered` dan `totals` (hasil `calculateInvoice`) sebagai snapshot saat dokumen dibuat atau diperbarui:

1. **Integritas historis:** Jika pemilik usaha mengubah status pendaftaran GST di `BusinessProfile` di kemudian hari, kuota dan invoice lama tidak ikut berubah angkanya.
2. **Konsistensi laporan dan PDF:** Nilai subtotal, GST, dan total pada daftar, PDF, dan laporan kuartalan selalu berasal dari angka yang sama tanpa risiko perbedaan akibat perubahan konfigurasi di masa depan.
