# Validator ABN, BSB, dan Nomor Rekening

Modul `src/lib/validators` memeriksa input yang dipakai di profil bisnis dan klien. Semuanya adalah fungsi murni tanpa ketergantungan ke UI.

> **Catatan penting:** validator ini hanya memeriksa **bentuk** (format dan checksum). Lolos validasi **tidak** berarti ABN terdaftar atau aktif, atau BSB dan rekening benar-benar ada. Untuk ABN, pastikan lewat ABN Lookup di abr.business.gov.au.

## 1. Bentuk hasil

Semua fungsi `validateXxx` mengembalikan `ValidationResult`:

```ts
type ValidationResult =
  | { valid: true; value: string }                 // value = digit ternormalisasi
  | { valid: false; error: ValidationErrorCode };
```

| Kode galat | Arti |
| --- | --- |
| `empty` | Input kosong atau hanya spasi dan tanda hubung |
| `invalid_characters` | Ada karakter selain angka ASCII, spasi, dan tanda hubung |
| `wrong_length` | Jumlah digit tidak sesuai |
| `bad_checksum` | Digit pemeriksa tidak cocok (hanya ABN) |

Hasil berupa kode, bukan teks, supaya UI bebas memilih bahasa pesan (misalnya pesan bahasa Inggris untuk pengguna di Australia).

## 2. Normalisasi

Sebelum diperiksa, spasi dan tanda hubung dibuang, jadi `51 824 753 556`, `51-824-753-556`, dan `51824753556` dianggap sama. Angka non-ASCII (misalnya angka lebar penuh `５１８…`) ditolak.

## 3. ABN (Australian Business Number)

11 digit dengan algoritma checksum:

1. Kurangi 1 dari digit pertama.
2. Kalikan tiap digit dengan bobot posisi: `10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19`.
3. Jumlahkan semua hasil.
4. ABN valid jika jumlahnya habis dibagi **89**.

### Contoh: `51 824 753 556`

| Posisi | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Digit | 5 | 1 | 8 | 2 | 4 | 7 | 5 | 3 | 5 | 5 | 6 |
| Setelah dikurangi 1 (posisi 1) | 4 | 1 | 8 | 2 | 4 | 7 | 5 | 3 | 5 | 5 | 6 |
| Bobot | 10 | 1 | 3 | 5 | 7 | 9 | 11 | 13 | 15 | 17 | 19 |
| Hasil kali | 40 | 1 | 24 | 10 | 28 | 63 | 55 | 39 | 75 | 85 | 114 |

```
jumlah = 40 + 1 + 24 + 10 + 28 + 63 + 55 + 39 + 75 + 85 + 114 = 534
534 ÷ 89 = 6 tepat (sisa 0)  →  ABN valid
```

### Kemampuan mendeteksi salah ketik

Karena hasil kali terbesar dari perubahan satu digit (maks. 9 × 19 = 171) tidak pernah kelipatan 89 kecuali 0, checksum ini mendeteksi:

- Perubahan **satu digit** di posisi mana pun
- **Dua digit bersebelahan yang tertukar** (selisih terbesar 9 × 9 = 81, kurang dari 89)

Keduanya diuji secara menyeluruh di `abn.test.ts`.

### Fungsi

| Fungsi | Kegunaan |
| --- | --- |
| `validateAbn(input)` | Validasi lengkap, mengembalikan `ValidationResult` |
| `isValidAbn(input)` | Versi boolean |
| `formatAbn(input)` | Format `XX XXX XXX XXX`; input dikembalikan apa adanya jika bukan 11 digit |

## 4. BSB (Bank State Branch)

- 6 digit, boleh ditulis `062-000` atau `062000`.
- **Hanya format.** BSB tidak punya checksum, dan modul ini tidak memeriksa daftar BSB resmi.
- Angka nol di depan dipertahankan (nilai disimpan sebagai string, bukan angka).

| Fungsi | Kegunaan |
| --- | --- |
| `validateBsb(input)` / `isValidBsb(input)` | Validasi format |
| `formatBsb(input)` | Format `XXX-XXX` |

## 5. Nomor rekening

- 6 sampai 9 digit (rentang yang umum di Australia).
- **Hanya format.** Beberapa lembaga keuangan punya aturan sendiri, jadi anggap ini pemeriksaan kewajaran. Jika ada kasus nyata yang ditolak, sesuaikan `ACCOUNT_MIN_LENGTH` dan `ACCOUNT_MAX_LENGTH` di `bank.ts`.

| Fungsi | Kegunaan |
| --- | --- |
| `validateAccountNumber(input)` / `isValidAccountNumber(input)` | Validasi format |

## 6. Contoh pemakaian

```ts
import { validateAbn, formatAbn, validateBsb } from './src/lib/validators';

const abn = validateAbn('51 824 753 556');
if (abn.valid) {
  console.log(formatAbn(abn.value)); // "51 824 753 556"
} else {
  console.log(abn.error); // 'bad_checksum' | 'wrong_length' | ...
}

validateBsb('062-000'); // { valid: true, value: '062000' }
```

## 7. Menjalankan test

```bash
npm test
```
