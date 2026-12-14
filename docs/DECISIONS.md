# Catatan Keputusan Teknis

Setiap entri mencatat konteks, keputusan, alasan, dan konsekuensinya. Status **Diterapkan** berarti sudah ada di kode; **Direncanakan** berarti baru keputusan arah dan belum diimplementasikan.

---

## D1. Uang disimpan sebagai bilangan bulat dalam sen

**Status:** Diterapkan (`src/lib/gst`)

**Konteks:** Perhitungan keuangan dengan float menghasilkan galat seperti `0.1 + 0.2 = 0.30000000000000004`, yang bisa membuat total invoice meleset satu sen.

**Keputusan:** Semua nilai uang berupa integer sen (`$10.50` = `1050`). Konversi ke tampilan dolar hanya dilakukan di `formatAUD`.

**Alasan:** Aritmetika integer eksak. Tidak ada galat akumulasi, dan hasil bisa dibandingkan dengan `===`.

**Konsekuensi:** Input pengguna (dolar) harus dikonversi ke sen di batas UI. Quantity dibatasi 2 desimal supaya perkaliannya tetap bisa dilakukan dengan integer.

---

## D2. Pembulatan half-up menjauhi nol (`divRound`)

**Status:** Diterapkan

**Konteks:** GST sering menghasilkan pecahan sen (misalnya 10% dari 45 sen = 4,5 sen). Perlu satu aturan pembulatan yang konsisten, termasuk untuk credit note (nilai negatif).

**Keputusan:** Setengah sen dibulatkan menjauhi nol: 4,5 menjadi 5, dan -4,5 menjadi -5. Diimplementasikan murni dengan integer: `sign(n) × floor((2·|n| + d) / (2·d))`.

**Alasan:** Mudah dijelaskan, simetris untuk nilai negatif, dan tidak bergantung pada perilaku `Math.round` (yang membulatkan -4,5 ke -4).

**Konsekuensi:** Jika akuntan atau perangkat lunak akuntansi memakai metode lain, hasilnya bisa berbeda satu sen. Metode ini perlu dikonfirmasi untuk penggunaan nyata.

---

## D3. GST dihitung sekali di level invoice, bukan per baris

**Status:** Diterapkan

**Konteks:** Menghitung GST per baris lalu menjumlahkannya membuat selisih pembulatan menumpuk. Contoh: tiga baris 15 sen menghasilkan GST 6 sen per baris, tetapi 5 sen jika dihitung dari total 45 sen.

**Keputusan:** GST dihitung dari jumlah seluruh item kena GST, lalu dibulatkan satu kali.

**Alasan:** Lebih akurat terhadap tarif sebenarnya dan menghindari akumulasi selisih pada invoice dengan banyak baris.

**Konsekuensi:** GST per baris tidak ditampilkan sebagai angka resmi. Jika suatu saat dibutuhkan, harus dihitung sebagai informasi tambahan dan tidak boleh dijumlahkan ke total. Praktik ini perlu diverifikasi ke ATO atau akuntan.

---

## D4. Dua mode harga: eksklusif dan inklusif GST

**Status:** Diterapkan

**Konteks:** Tradie dan usaha kecil di Australia sering menyebut harga dengan atau tanpa GST, tergantung pelanggan (bisnis atau konsumen).

**Keputusan:** Mendukung `priceMode: 'exclusive'` (GST = 10% dari dasar) dan `'inclusive'` (GST = 1/11 dari total kena GST). Round trip antar kedua mode diuji untuk 0 sampai 5.000 sen.

**Alasan:** Mencerminkan cara harga dikutip di dunia nyata, dan pembuktian round trip menjaga kedua mode tetap konsisten.

**Konsekuensi:** Setiap invoice harus menyimpan `priceMode` agar total bisa direproduksi persis.

---

## D5. Validator mengembalikan kode galat, bukan exception atau teks

**Status:** Diterapkan (`src/lib/validators`)

**Konteks:** Input pengguna yang salah adalah kejadian normal, bukan keadaan luar biasa. Pesan galat juga perlu bisa diganti bahasa.

**Keputusan:** Validator mengembalikan `{ valid: true, value }` atau `{ valid: false, error: <kode> }` dengan kode `empty`, `invalid_characters`, `wrong_length`, `bad_checksum`.

**Alasan:** Alur kontrol lebih jelas daripada try/catch, hasil bertipe sehingga kompiler memaksa penanganan kedua kasus, dan teks pesan dipisah dari logika.

**Konsekuensi:** Lapisan UI wajib memetakan kode ke pesan yang ramah (bahasa Inggris untuk pengguna Australia).

---

## D6. ABN, BSB, dan nomor rekening disimpan sebagai string digit

**Status:** Diterapkan

**Konteks:** BSB seperti `012-345` punya angka nol di depan yang hilang jika disimpan sebagai number. Pengguna juga mengetik dengan spasi atau tanda hubung yang beragam.

**Keputusan:** Input dinormalisasi (spasi dan tanda hubung dibuang) menjadi string yang hanya berisi digit ASCII, lalu diformat ulang hanya saat ditampilkan (`formatAbn`, `formatBsb`).

**Alasan:** Menjaga angka nol di depan, mempermudah perbandingan dan pencarian, dan satu format penyimpanan.

**Konsekuensi:** Validasi ABN hanya memeriksa bentuk dan checksum. Memastikan ABN terdaftar perlu pemeriksaan lewat ABN Lookup (abr.business.gov.au).

---

## D7. Dokumentasi dan test saling mengunci

**Status:** Diterapkan

**Konteks:** Dokumen perhitungan mudah usang jika kode berubah tanpa ada yang menyadarinya.

**Keputusan:** Semua contoh hitungan di `docs/GST-CALCULATIONS.md` dan README diverifikasi oleh `src/lib/gst/examples.test.ts`.

**Alasan:** Jika angka di kode berubah, test gagal dan memaksa dokumen diperbarui (dan sebaliknya).

**Konsekuensi:** Mengubah contoh di dokumen berarti mengubah test yang sama.

---

## D8. Logika murni dipisah dari UI; kode diatur per fitur

**Status:** Diterapkan (struktur folder)

**Konteks:** Logika keuangan harus mudah diuji tanpa merender komponen, dan fitur perlu bisa dikerjakan secara independen.

**Keputusan:** `src/lib/` berisi fungsi murni; aturan bisnis fitur ada di `*.service.ts`; kode dikelompokkan per fitur di `src/features/`; tipe domain tunggal di `src/types/`.

**Alasan:** Unit test cepat dan tanpa DOM, batas tanggung jawab jelas, dan satu fitur bisa dihapus tanpa memengaruhi yang lain.

**Konsekuensi:** Perlu disiplin agar komponen tidak menyimpan aturan bisnis.

---

## D9. Local-first dengan Dexie (IndexedDB), tanpa backend pada tahap awal

**Status:** Diterapkan (`src/db/`)

**Konteks:** Proyek portfolio perlu mudah didemokan dan cepat selesai. Pengguna sasaran (tradie) sering bekerja di lokasi dengan sinyal buruk.

**Keputusan:** Data disimpan lokal di IndexedDB lewat Dexie, diakses hanya melalui repository di `src/db/repositories/`. Sinkronisasi (`src/db/sync/`) ditambahkan setelah fitur inti selesai.

**Alasan:** Tidak perlu server untuk demo, mendukung mode offline sejak awal, dan lapisan repository memungkinkan penggantian ke backend nanti tanpa mengubah UI.

**Konsekuensi:** Data hanya ada di satu perangkat sampai sinkronisasi dibuat. Perlu fitur cadangan data (ekspor dan impor JSON) agar pengguna tidak kehilangan data.

---

## D10. PWA dengan dukungan offline

**Status:** Direncanakan

**Konteks:** Aplikasi dipakai di lapangan, sering di ponsel dan tanpa koneksi stabil.

**Keputusan:** Dibuat sebagai PWA (manifest, service worker, install prompt) dengan alur membuat invoice yang tetap berfungsi offline.

**Alasan:** Relevan langsung dengan pengguna sasaran dan menjadi nilai jual teknis di portfolio.

**Konsekuensi:** Perlu strategi cache dan penanganan konflik sinkronisasi, serta test end-to-end untuk skenario offline.

---

## D11. Alat uji: Vitest untuk unit test, Playwright untuk end-to-end

**Status:** Vitest diterapkan; Playwright direncanakan

**Konteks:** Butuh test unit yang cepat untuk logika keuangan dan test alur lengkap untuk fitur utama dan aksesibilitas.

**Keputusan:** Vitest untuk `*.test.ts` di samping sumbernya. Test end-to-end memakai Playwright dengan penamaan `*.e2e.ts` di `e2e/`, supaya tidak ikut terambil oleh Vitest. Rencana pengujian ditulis sebagai `it.todo(...)` agar terlihat di laporan tanpa menggagalkan test.

**Alasan:** Vitest berjalan cepat dan cocok dengan TypeScript. Pemisahan penamaan mencegah dua runner saling berebut file.

**Konsekuensi:** Konfigurasi Playwright harus mengatur `testMatch` ke `**/*.e2e.ts` saat ditambahkan.

---

## D12. TypeScript strict dengan `noUncheckedIndexedAccess`

**Status:** Diterapkan

**Konteks:** Kesalahan akses array dan nilai `undefined` adalah sumber bug umum dalam kode keuangan.

**Keputusan:** Mengaktifkan `strict` dan `noUncheckedIndexedAccess` sejak awal.

**Alasan:** Kompiler menangkap kasus tepi (indeks di luar jangkauan, nilai opsional) sebelum menjadi bug di runtime.

**Konsekuensi:** Kode sedikit lebih panjang karena harus menangani kemungkinan `undefined`, dan itu memang disengaja.

---

## D13. Total disimpan sebagai snapshot

**Status:** Diterapkan (`src/types/quote.ts`, `src/types/invoice.ts`)

**Konteks:** Status pendaftaran GST atau tarif/pengaturan di profil bisnis dapat berubah seiring waktu, sementara kuota dan invoice yang sudah diterbitkan harus mempertahankan angka aslinya.

**Keputusan:** `Quote` dan `Invoice` menyimpan `gstRegistered` serta `totals` (`InvoiceTotals` hasil `calculateInvoice`) sebagai snapshot saat dibuat/diperbarui.

**Alasan:** Menjamin integritas historis dokumen keuangan dan konsistensi angka di tampilan daftar, PDF, serta laporan tanpa bergantung pada konfigurasi bisnis saat ini.

**Konsekuensi:** Setiap perubahan pada `items`, `priceMode`, atau `gstRegistered` di service wajib menghitung ulang `totals` lewat `calculateInvoice` sebelum disimpan.

---

## D14. Status overdue diturunkan, bukan disimpan

**Status:** Diterapkan (`src/types/invoice.ts`, `src/lib/dates/dates.ts`)

**Konteks:** Invoice berstatus `'sent'` menjadi terlambat secara otomatis begitu melewati `dueDate`, tanpa ada aksi pengguna yang mengubah rekaman di database.

**Keputusan:** `InvoiceStatus` hanya menyimpan `'draft' | 'sent' | 'paid'`. Status terlambat dihitung secara dinamis dengan fungsi murni `isOverdue(invoice, today)`.

**Alasan:** Menghindari data basi (stale state) di IndexedDB dan tidak memerlukan job latar belakang untuk memperbarui status setiap pergantian hari.

**Konsekuensi:** Query atau tampilan yang membutuhkan daftar invoice terlambat memfilter invoice berstatus `'sent'` lalu memeriksa `isOverdue(invoice, today)`.