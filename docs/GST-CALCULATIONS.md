# Perhitungan GST

Dokumen ini menjelaskan cara modul `src/lib/gst/gst.ts` menghitung kuota dan invoice untuk bisnis di Australia. Semua angka contoh di bawah diverifikasi oleh `src/lib/gst/examples.test.ts`.

> **Catatan:** ini alat bantu, bukan nasihat pajak. Aturan GST dan persyaratan *tax invoice* dapat berubah, jadi cek ato.gov.au atau tanyakan ke akuntan sebelum dipakai untuk keperluan nyata.

## 1. Prinsip dasar

| Prinsip | Penjelasan |
| --- | --- |
| Uang dalam **sen** | Semua nilai uang adalah bilangan bulat (`$10.50` = `1050`). Tidak ada float, jadi tidak ada error seperti `0.1 + 0.2`. |
| Tarif GST | 10%, disimpan sebagai basis point: `GST_RATE_BP = 1000` (dari penyebut `10_000`). |
| Pembulatan | **Half-up menjauhi nol**: 0,5 sen dibulatkan ke atas, dan -0,5 sen ke -1 sen (simetris untuk credit note). |
| GST dihitung sekali | GST dihitung pada **total item kena GST di level invoice**, bukan per baris. |

## 2. Rumus

### 2.1 Pembulatan bilangan bulat (`divRound`)

```
divRound(n, d) = sign(n) × floor( (2·|n| + d) / (2·d) )      untuk d > 0
```

Hasilnya sama dengan membagi `n / d` lalu membulatkan setengah ke atas, tetapi seluruhnya memakai bilangan bulat.

### 2.2 Jumlah satu baris

```
qtyH      = quantity × 100                    (maks. 2 desimal, dibulatkan ke bilangan bulat)
gross     = divRound(qtyH × unitPriceCents, 100)

diskon persen:  discount = divRound(gross × pctH, 10000)      pctH = persen × 100
diskon tetap:   discount = nilai sen (tidak boleh > gross)

amount    = gross − discount
```

Contoh: 2,5 jam × $95,00 dengan diskon 10%:

```
qtyH     = 250
gross    = divRound(250 × 9500, 100) = 23750        ($237.50)
pctH     = 1000
discount = divRound(23750 × 1000, 10000) = 2375     ($23.75)
amount   = 23750 − 2375 = 21375                     ($213.75)
```

### 2.3 Mode harga eksklusif GST (default)

Harga item **belum** termasuk GST.

```
subtotal = Σ amount (semua baris)
taxable  = Σ amount (baris kena GST)
GST      = divRound(taxable × 1000, 10000)          ( = 10% dari taxable )
total    = subtotal + GST
```

### 2.4 Mode harga inklusif GST

Harga item kena GST **sudah** termasuk GST.

```
total    = Σ amount (semua baris)
GST      = divRound(taxableInclusive × 1000, 11000) ( = 1/11 dari taxableInclusive )
subtotal = total − GST
```

### 2.5 Aturan item

| Kondisi | Efek |
| --- | --- |
| `gstFree: true` pada item | Item tidak masuk dasar GST (`taxable`), tetapi tetap masuk subtotal dan total. |
| `gstRegistered: false` | GST = 0 untuk seluruh invoice; semua nilai dilaporkan sebagai `gstFreeCents`. |

### 2.6 Field hasil (`InvoiceTotals`)

| Field | Arti |
| --- | --- |
| `lines[]` | Jumlah tiap baris dan penanda kena GST atau tidak |
| `subtotalCents` | Total sebelum GST |
| `gstCents` | GST pada invoice |
| `totalCents` | Total yang dibayar pelanggan |
| `taxableCents` | Bagian subtotal yang kena GST (tanpa GST) |
| `gstFreeCents` | Bagian subtotal yang bebas atau tidak kena GST |

Invarian yang selalu benar (diuji di `gst.test.ts`):

```
subtotalCents + gstCents  = totalCents
taxableCents + gstFreeCents = subtotalCents
```

## 3. Contoh hitungan

### Contoh 1: kuota tradie (harga eksklusif GST)

| Item | Qty | Harga satuan | Diskon | Jumlah |
| --- | --- | --- | --- | --- |
| Call-out fee | 1 | $80.00 | | $80.00 |
| Labour (jam) | 2,5 | $95.00 | 10% | $213.75 |
| Copper pipe (m) | 3 | $12.40 | | $37.20 |

```
subtotal = 8000 + 21375 + 3720 = 33095     ($330.95)
GST      = divRound(33095 × 1000, 10000)
         = divRound(33095000, 10000) = 3310   ($33.095 → $33.10)
total    = 33095 + 3310 = 36405            ($364.05)
```

### Contoh 2: memecah total inklusif GST

Total $364.05 (36405 sen) dipecah kembali:

```
GST      = divRound(36405 × 1000, 11000) = 3310   ($33.10)
subtotal = 36405 − 3310 = 33095                   ($330.95)
```

Hasilnya cocok dengan Contoh 1, yang menunjukkan kedua mode konsisten.

### Contoh 3: GST level invoice vs per baris

Tiga baris masing-masing $0.15 (15 sen):

| Cara | Hitungan | GST |
| --- | --- | --- |
| Per baris | 3 × divRound(15 × 10%) = 3 × 2 | 6 sen |
| **Level invoice (dipakai)** | divRound(45 × 10%) = divRound(4,5) | **5 sen** |

Per baris, selisih pembulatan menumpuk (1,5 → 2 tiga kali). Level invoice lebih akurat.

### Contoh 4: campuran kena GST dan bebas GST

| Item | Jumlah | Kena GST? |
| --- | --- | --- |
| Jasa | $100.00 | Ya |
| Barang GST-free | $50.00 | Tidak |

```
subtotal = 15000
GST      = 10% × 10000 = 1000
total    = 16000     ($160.00)
taxable  = 10000, gstFree = 5000
```

### Contoh 5: bisnis tidak terdaftar GST

Item pada Contoh 1 dengan `gstRegistered: false`: GST = $0, total = $330.95.

## 4. Tabel pembulatan

| Sen | `addGst` (10%) | `gstFromInclusive` (1/11) |
| --- | --- | --- |
| 1 | 0 | 0 |
| 4 | 0 | 0 |
| 5 | 1 | 0 |
| 14 | 1 | 1 |
| 15 | 2 | 1 |
| 25 | 3 | 2 |
| 10000 | 1000 | 909 |

Untuk semua harga eksklusif `x`, memecah kembali `x + addGst(x)` selalu menghasilkan GST yang sama (diuji untuk 0 sampai 5.000 sen).

## 5. Validasi input

Fungsi melempar `RangeError` untuk:

- Harga satuan atau nilai uang yang bukan bilangan bulat sen (misalnya `10.5`)
- Quantity bukan angka, atau lebih dari 2 desimal
- Diskon persen di luar 0 sampai 100, atau lebih dari 2 desimal
- Diskon tetap negatif, atau lebih besar dari jumlah baris
- Hasil perkalian yang melebihi batas bilangan bulat aman JavaScript

## 6. Batasan dan hal yang perlu diverifikasi

- **Tax invoice:** ATO mensyaratkan isi tertentu (misalnya tulisan "Tax Invoice", ABN penjual, tanggal, deskripsi, dan jumlah GST). Ada juga ambang nilai penjualan yang mengubah kewajiban penerbitannya. Verifikasi aturan terbarunya di ato.gov.au saat membangun fitur invoice.
- **Metode pembulatan:** modul ini memakai GST level invoice dengan pembulatan half-up. Jika akuntan atau perangkat lunak akuntansi Anda memakai metode lain, sesuaikan.
- **Laporan BAS:** `taxableCents` dan `gstFreeCents` dapat menjadi dasar laporan GST per kuartal, tetapi pemetaan ke kolom BAS belum dibuat dan perlu diverifikasi.
- **Tarif lain:** hanya tarif 10% yang didukung. Perubahan tarif cukup dengan memperbarui `GST_RATE_BP`, tetapi kasus khusus (misalnya GST-free vs *input-taxed*) belum dimodelkan.

## 7. Menjalankan test

```bash
npm install
npm test            # jalankan semua unit test
npm run typecheck   # cek tipe TypeScript
```
