# Panduan Pemasangan dan Pengujian

**Kuesioner:** *Identity as an Instrument of Political Mobilization in Indonesia* (pilot, versi `pilot-v1.0`)
**Arsitektur:** HTML/CSS/JavaScript (GitHub Pages) → Google Apps Script (Web App) → Google Sheets → ekspor CSV untuk SmartPLS

Panduan ini berurutan. Jangan melewati langkah pengujian sebelum website dipublikasikan.

---

## 0. Isi paket

```
kuesioner-penelitian/
├── index.html                 # Halaman utama (struktur)
├── css/style.css              # Gaya tampilan (responsif)
├── js/
│   ├── config.js              # ← SATU-SATUNYA file yang perlu Anda isi
│   ├── texts.js               # Teks antarmuka, persetujuan, label skala (ID & EN)
│   ├── instrument.js          # 20 butir + demografi (sudah disetujui; jangan diubah)
│   └── app.js                 # Logika navigasi, validasi, pengiriman
├── apps-script/Code.gs        # Backend: validasi, penyimpanan ke Sheet, ekspor CSV
├── templates/responses_header.csv   # Referensi urutan kolom
└── PANDUAN-PEMASANGAN.md      # Panduan ini
```

Tidak ada kunci API atau kata sandi di dalam paket ini.

---

## 1. Siapkan Google Sheets (database)

1. Buka Google Sheets dan buat berkas baru, misalnya **“Kuesioner Disertasi — Pilot”**.
2. Biarkan berkas ini di akun Google Anda. Jangan dibagikan ke publik. Responden tidak perlu mengakses Sheet ini.
3. Untuk pengujian, **buat salinan terpisah** (File > Buat salinan) dengan nama “Kuesioner — UJI”. Gunakan salinan ini pada Bagian 6 agar data uji tidak tercampur dengan data pilot.

---

## 2. Pasang backend Google Apps Script

1. Di Sheet, pilih **Ekstensi > Apps Script**.
2. Hapus isi editor yang sudah ada, lalu tempel seluruh isi `apps-script/Code.gs`.
3. Simpan proyek (ikon disket). Beri nama, misalnya “Backend Kuesioner”.
4. Pilih fungsi **`setupSheets`** di menu dropdown, lalu klik **Jalankan**.
5. Saat diminta izin, pilih akun Anda > **Lanjutan** > **Buka (nama proyek)** > **Izinkan**.
6. Kembali ke Sheet. Akan ada dua sheet: **responses** (berisi header kolom) dan **codebook** (kamus variabel).

> Skrip ini terikat (bound) ke Sheet, sehingga tidak perlu memasukkan ID Sheet ke dalam kode.

---

## 3. Terapkan Web App (agar bisa menerima jawaban)

1. Di editor Apps Script, klik **Terapkan > Deployment baru**.
2. Klik ikon roda gigi di sebelah “Pilih jenis”, lalu pilih **Aplikasi web**.
3. Isi:
   - **Deskripsi:** `pilot-v1.0`
   - **Jalankan sebagai:** **Saya** (akun pemilik)
   - **Siapa yang memiliki akses:** **Siapa saja**
4. Klik **Terapkan**, lalu salin **URL Aplikasi Web** yang berakhiran `/exec`.

> “Siapa saja” berarti responden tidak perlu login Google. Keamanan dijaga oleh validasi di server dan oleh pembatasan pada skrip. Jika Anda mengubah kode `Code.gs` di kemudian hari, lakukan **Terapkan > Kelola deployment > Edit > Versi baru**, dan URL tetap sama.

**Uji cepat:** buka URL `/exec` di browser. Hasil yang benar adalah teks JSON seperti `{"ok":true,"service":"kuesioner-penelitian","version":"pilot-v1.0"}`.

---

## 4. Isi konfigurasi website

Buka `js/config.js` dan isi:

| Kunci | Isi dengan |
|---|---|
| `APPS_SCRIPT_URL` | URL `/exec` dari Bagian 3 |
| `CONTACT_EMAIL` | Email peneliti (atau kosongkan `""`) |
| `ETHICS_APPROVAL` | **Biarkan kosong** sampai nomor persetujuan etik resmi tersedia. Website tidak akan menampilkan klaim etik yang belum ada. |
| `ENGLISH_ENABLED` | `true` (sudah disetujui) |

Website tidak akan mengirim data jika `APPS_SCRIPT_URL` masih berisi teks “GANTI…”. Responden akan melihat pesan “belum terhubung ke server”.

---

## 5. Uji lokal (sebelum publikasi)

Website harus diuji di komputer Anda sebelum diunggah.

1. Buka terminal di folder `kuesioner-penelitian`, lalu jalankan:
   ```bash
   python3 -m http.server 8000
   ```
   (Windows: `python -m http.server 8000`)
2. Buka **http://localhost:8000** di Chrome atau Edge.
3. Ikuti daftar periksa berikut:

**Daftar periksa tampilan dan navigasi**
- [ ] Halaman persetujuan tampil dengan judul, tujuan, sukarela, kerahasiaan, dan hak untuk berhenti.
- [ ] Tombol **Berikutnya** tidak bisa dilanjutkan sebelum kotak persetujuan dicentang dan pertanyaan usia dijawab.
- [ ] Memilih **Tidak** pada pertanyaan usia menampilkan pesan penghentian dan tidak bisa lanjut.
- [ ] Bagian demografi bisa dilewati tanpa pesan error.
- [ ] Usia diisi `15` lalu Berikutnya: muncul pesan error. Usia `18`–`100` diterima.
- [ ] Stepper di atas bisa diklik untuk kembali ke bagian yang sudah dibuka. Bagian yang belum dibuka tidak bisa dipilih.
- [ ] Progress bar bertambah ketika jawaban dipilih (dihitung dari 20 pernyataan).
- [ ] Bagian Identitas Agama, Identitas Etnis, Persepsi Ancaman, Mobilisasi Politik memakai skala **1–5 persetujuan**.
- [ ] Bagian Paparan Media Digital memakai skala **1–5 frekuensi** (Tidak Pernah … Sangat Sering).
- [ ] Jika ada pernyataan belum dijawab lalu tekan Berikutnya, pesan error tampil dan kotak yang kosong ditandai merah.
- [ ] Tombol bahasa **EN** mengubah seluruh teks antarmuka dan pernyataan ke bahasa Inggris, tanpa kehilangan jawaban.
- [ ] Tampilan nyaman di layar ponsel (gunakan mode perangkat di DevTools: F12 > ikon ponsel).

**Daftar periksa validasi**
- [ ] Honeypot tidak terlihat di layar dan tidak bisa diisi responden biasa.
- [ ] Setelah 20 pernyataan terisi, tombol **Kirim Jawaban** muncul di langkah Tinjau.

---

## 6. Uji pengiriman ke Google Sheets

Lakukan pengujian ini **pada salinan Sheet “UJI”** (lihat Bagian 1), dan **dengan URL Web App yang sama** atau URL deployment uji.

1. Pastikan `APPS_SCRIPT_URL` di `config.js` menunjuk ke deployment yang tersambung ke **Sheet UJI**. Caranya: buat deployment dari salinan Sheet UJI dengan langkah Bagian 2 dan 3, lalu salin URL-nya.
2. Jalankan website lokal, isi seluruh pertanyaan, lalu tekan **Kirim Jawaban**. Server menolak pengiriman yang kurang dari 10 detik sejak halaman dibuka (ini batas anti-bot). Saat menguji, pastikan waktu pengisian lebih dari 10 detik; jika tidak, muncul pesan “belum berhasil dikirim” dan baris tidak bertambah.
3. Harus muncul halaman **“Terima Kasih … Jawaban Anda telah berhasil dikirim.”**
4. Buka Sheet UJI > sheet **responses**. Harus ada **satu baris** baru:
   - `response_id` berbentuk UUID
   - `timestamp` terisi
   - 20 kolom indikator berisi angka 1–5
   - kolom demografi sesuai pilihan (kosong jika dilewati)
   - `consent_agreed` = 1, `instrument_version` = `pilot-v1.0`
5. Uji **pencegahan pengiriman ganda**: tekan Kirim Jawaban lagi pada halaman yang sama. Sheet tidak boleh bertambah baris.
6. Uji **penyaringan usia**: pilih Tidak pada pertanyaan usia. Pengiriman tidak boleh terjadi, dan Sheet tidak boleh berubah.
7. Uji **ekspor**: pada Sheet UJI, pilih **Penelitian > Ekspor CSV untuk SmartPLS**. Berkas CSV akan dibuat di Google Drive. Buka berkas tersebut dan periksa header serta jumlah kolom.
8. **Hapus baris uji** dari sheet responses sebelum pilot dimulai. Jangan mengisi data buatan.

> Jika halaman konfirmasi tidak muncul, buka Konsol browser (F12 > Console) dan periksa pesan kesalahannya. Penyebab paling umum: URL `/exec` salah, atau deployment belum diberi akses “Siapa saja”.

---

## 7. Unggah ke GitHub Pages

1. Buat akun di github.com jika belum punya.
2. Klik **New repository**. Gunakan nama baru, misalnya `Kuesioner_Identitas_Mobilisasi_Indonesia`. Pilih **Public** (GitHub Pages gratis hanya untuk repositori publik). Jangan tambahkan README.
3. Di halaman repositori, pilih **Add file > Upload files**, lalu seret **isi folder** `kuesioner-penelitian` (file dan subfolder `css`, `js`, `apps-script`, `templates`).
   - Pastikan `index.html` berada di **root** repositori (bukan di dalam subfolder).
4. Klik **Commit changes**.
5. Buka **Settings > Pages**. Pada **Build and deployment**:
   - **Source:** Deploy from a branch
   - **Branch:** `main` dan folder `/ (root)`
   - Klik **Save**.
6. Tunggu 1–3 menit. Alamat website akan berbentuk:
   `https://USERNAME.github.io/Kuesioner_Identitas_Mobilisasi_Indonesia/`
7. **Ulangi Bagian 5 dan 6 pada alamat GitHub Pages**. Pastikan pengiriman masih berhasil.

> Jika Anda mengubah `config.js` setelah unggah, cukup commit ulang file tersebut. Perubahan akan tampil dalam beberapa menit.

**Catatan keamanan repositori:** kode di GitHub bersifat publik. Itu tidak masalah karena tidak ada kunci rahasia di dalamnya. Jangan pernah memasukkan kata sandi, token, atau ID akun pribadi ke dalam berkas repositori.

---

## 8. Ekspor data ke CSV dan SmartPLS

**Cara A (paling sederhana):** di Google Sheets, pilih **File > Unduh > Nilai yang dipisahkan koma (.csv)** pada sheet **responses**. Pada Sheets berbahasa Inggris, menu ini bernama **Comma-separated values (.csv)**.

**Cara B:** pilih **Penelitian > Ekspor CSV untuk SmartPLS**. Berkas akan dibuat di Google Drive.

**Membuka di Excel:** gunakan **Data > Dari Teks/CSV**, pilih encoding **UTF-8**, dan pemisah **koma**. Kolom angka tidak boleh berubah menjadi tanggal atau teks.

**Mengimpor ke SmartPLS:**
- Gunakan format CSV dengan header di baris pertama.
- Kolom indikator yang diimpor adalah `RS1`–`RS4`, `ES1`–`ES4`, `PT1`–`PT4`, `PM1`–`PM4`, `DME1`–`DME4`.
- Kolom `response_id`, `timestamp`, `language`, `consent_agreed`, dan `instrument_version` bukan indikator. Jangan dimasukkan ke model.
- Demografi kosong dibiarkan kosong (bukan 0).
- Catatan skala: `DME1`–`DME4` menggunakan skala frekuensi 1–5. Empat konstruk lainnya menggunakan skala persetujuan 1–5. Dokumentasikan perbedaan ini di bagian metode disertasi.

**Kamus variabel:** sheet **codebook** berisi definisi setiap kolom, label Indonesia dan Inggris, serta kode nilai demografi.

---

## 9. Daftar periksa sebelum pilot dimulai

- [ ] `setupSheets` sudah dijalankan.
- [ ] Deployment Web App memakai akses **Siapa saja** dan menjalankan sebagai **Saya**.
- [ ] `config.js` berisi URL `/exec` yang benar dan email peneliti.
- [ ] `ETHICS_APPROVAL` **kosong** jika nomor etik belum ada; jika sudah ada, isi nomor resmi dari komite.
- [ ] Pengujian Bagian 5 dan 6 lolos, termasuk pencegahan pengiriman ganda dan penyaringan usia.
- [ ] Baris uji sudah dihapus dari sheet responses pilot.
- [ ] Website sudah diuji di alamat GitHub Pages dan di ponsel.
- [ ] Versi bahasa Inggris sudah ditinjau oleh peneliti.

---

## 10. Batasan yang perlu Anda ketahui

- **Tidak ada penyimpanan di perangkat responden.** Jawaban hanya ada di halaman sampai dikirim. Jika halaman ditutup sebelum dikirim, jawaban hilang. Responden perlu diberi tahu.
- **Kuota Google Apps Script.** Akun gratis memiliki batas harian untuk panggilan dan jumlah eksekusi. Untuk pilot skala kecil ini biasanya cukup. Pantau jumlah baris di Sheet.
- **Perlindungan spam bersifat dasar.** Website memakai honeypot, batas waktu minimum 10 detik, validasi ketat, dan pencegahan ID ganda. Tidak ada CAPTCHA. Jika muncul spam, pertimbangkan penambahan CAPTCHA pada tahap berikutnya.
- **Pengujian ini dilakukan oleh Anda.** Pemeriksaan otomatis pada paket ini memastikan sintaks dan kesesuaian kode butir, tetapi tidak menggantikan pengujian di peramban dan di akun Google Anda.

---

## 11. Jika ada masalah

| Gejala | Penyebab umum | Solusi |
|---|---|---|
| Muncul “belum terhubung ke server” | `APPS_SCRIPT_URL` belum diisi | Isi `config.js` dengan URL `/exec` |
| Pengiriman gagal terus | URL salah, atau akses deployment bukan “Siapa saja” | Periksa URL; buat deployment versi baru dengan akses yang benar |
| Halaman konfirmasi tampil, tetapi tidak ada baris di Sheet | Skrip terhubung ke Sheet lain | Pastikan deployment dibuat dari Sheet yang benar (Ekstensi > Apps Script) |
| Baris bertambah dua kali | Ada dua pengiriman dengan ID berbeda | Jarang terjadi; periksa koneksi. Server menolak ID yang sama. |
| Ekspor CSV menampilkan kolom bergeser | Kolom disisipkan manual pada sheet | Jangan mengubah urutan kolom di sheet responses |
| Teks Inggris belum sesuai | Terjemahan belum ditinjau | Revisi `js/texts.js` dan `js/instrument.js` (bagian `en`) lalu commit ulang |
