# AGENTS.md

Panduan untuk AI coding agent dan kontributor yang bekerja di repo ini.

## Gambaran proyek

Tradie Invoice: aplikasi invoice dan kuota (quote) dengan GST untuk tradie dan usaha kecil di Australia. Proyek portfolio front end, berbasis TypeScript. Saat ini hanya `src/lib/gst` dan `src/lib/validators` yang sudah diimplementasikan; sisanya kerangka (lihat `docs/STRUCTURE.md`).

## Perintah

```bash
npm install
npm test            # unit test (Vitest)
npm run typecheck   # tsc --noEmit
```

Sebuah perubahan dianggap selesai hanya jika `npm run typecheck` dan `npm test` keduanya lulus.

## Aturan wajib (jangan dilanggar)

### Uang dan GST
- Semua nilai uang adalah **bilangan bulat dalam sen**. Jangan memakai float untuk uang, di mana pun.
- Pembulatan memakai `divRound` (half-up menjauhi nol). Jangan memakai `Math.round`, `toFixed`, atau perkalian desimal langsung untuk uang.
- GST dihitung **sekali di level invoice**, bukan per baris. Jangan menjumlahkan GST per baris.
- Tarif GST ada di `GST_RATE_BP` (basis point). Jangan menulis angka `0.1` atau `10` secara langsung di logika.
- Jika mengubah perilaku di `src/lib/gst`, perbarui juga `docs/GST-CALCULATIONS.md` dan `src/lib/gst/examples.test.ts` agar dokumen dan test tetap cocok.

### Validasi
- Validator mengembalikan `ValidationResult` berisi **kode galat** (`empty`, `invalid_characters`, `wrong_length`, `bad_checksum`), bukan teks dan bukan exception. Pesan untuk pengguna dibuat di lapisan UI.
- ABN, BSB, dan nomor rekening disimpan sebagai **string digit ternormalisasi** (angka nol di depan harus tetap ada). Jangan mengubahnya menjadi number.
- Lolos validasi ABN hanya berarti bentuk dan checksum benar, **bukan** bahwa ABN terdaftar. Jangan menulis UI atau teks yang menyiratkan ABN sudah "terverifikasi".

### Arsitektur
- `src/lib/` berisi fungsi murni tanpa ketergantungan ke UI, DOM, atau database.
- Aturan bisnis fitur ada di `*.service.ts`. Komponen React hanya menampilkan dan meneruskan input.
- Akses data hanya lewat repository di `src/db/repositories/`. Komponen dan service tidak memanggil Dexie langsung.
- Tipe domain didefinisikan sekali di `src/types/`. Jangan menduplikasi tipe di fitur.
- Kode satu fitur tinggal di `src/features/<nama-fitur>/`. Komponen bersama saja yang ke `src/components/`.

## Gaya kode

- TypeScript `strict` dan `noUncheckedIndexedAccess` aktif. Jangan memakai `any` dan jangan menonaktifkan aturan tipe agar test lolos.
- Penamaan: komponen React `PascalCase.tsx`; file lain `kebab-case.ts`; test berdampingan dengan sumbernya sebagai `*.test.ts`; test end-to-end sebagai `*.e2e.ts` di `e2e/` (pola ini sengaja tidak ikut dijalankan Vitest).
- Pesan galat dan teks UI untuk pengguna Australia ditulis dalam bahasa Inggris (en-AU). Dokumentasi proyek ditulis dalam bahasa Indonesia.
- Format tanggal untuk pengguna: `dd/mm/yyyy`. Mata uang: AUD lewat `formatAUD`.

## Pengujian

- Logika keuangan dan validasi **wajib** punya unit test, termasuk kasus pembulatan, nilai negatif (credit note), dan input tidak valid.
- File `it.todo(...)` adalah rencana pengujian. Jangan menghapusnya; ganti dengan test nyata saat fiturnya diimplementasikan.
- Jangan mengubah ekspektasi test yang sudah ada hanya agar test lulus. Jika ekspektasi memang salah, jelaskan alasannya di pesan commit.

## Aksesibilitas

Target WCAG 2.1 AA: form berlabel, navigasi keyboard penuh, kontras warna cukup, pesan galat terhubung ke input (`aria-describedby`), dan dialog dengan fokus terkunci.

## Yang tidak boleh dilakukan

- Jangan mengarang aturan pajak atau persyaratan ATO. Jika tidak yakin, tulis TODO dan rujuk ato.gov.au.
- Jangan menambah dependensi tanpa alasan yang jelas; jelaskan kebutuhannya di pesan commit.
- Jangan meng-commit `node_modules/`, berkas `.env`, atau data pelanggan asli (gunakan data contoh di `src/test/fixtures/`).

## Rujukan

- `docs/STRUCTURE.md`: pohon folder dan urutan pengerjaan
- `docs/GST-CALCULATIONS.md`: rumus dan contoh hitungan GST
- `docs/VALIDATORS.md`: algoritma ABN, aturan BSB dan rekening
- `docs/DECISIONS.md`: alasan di balik keputusan teknis

## Disclaimer

Proyek ini alat bantu, bukan nasihat pajak atau pengganti akuntan.