# Pasang Aplikasi HP OSM & Commissioning (GitHub Pages)

Hasilnya: satu alamat seperti `https://NAMAANDA.github.io/triwisnna-app/` berisi dua aplikasi (OSM dan Commissioning) yang bisa diinstal di HP: ikon sendiri, layar penuh tanpa bilah alamat, terbuka cepat, dan tetap menampilkan data terakhir saat sinyal hilang. Data tetap disimpan di Google Sheets lewat Apps Script yang sudah ada.

## Langkah 1 – Perbarui Apps Script (kedua app)
1. Salin ulang **Kode.gs** dan **Index.html** ke proyek Apps Script masing-masing:
   - OSM: `osm-autosync/gas/Kode.gs` dan `osm-autosync/gas/Index.html`
   - Commissioning: `osm-autosync/commissioning/gas/Kode.gs` dan `osm-autosync/commissioning/gas/Index.html`
2. Klik **Terapkan → Kelola deployment → ikon pensil → Versi: Versi baru → Terapkan**.
3. Pastikan "Siapa yang memiliki akses" = **Siapa saja**. Salin link **/exec** kedua app.

## Langkah 2 – Unggah ke GitHub
1. Buka github.com → **New repository**. Nama: `triwisnna-app`. Pilih **Public** (GitHub Pages gratis hanya untuk repo publik). Centang **Add a README**. Klik **Create repository**.
2. Ekstrak `aplikasi-hp-triwisnna.zip` di komputer.
3. Di repo, klik **Add file → Upload files**. Seret **isi** folder hasil ekstrak (folder `osm`, folder `commissioning`, `index.html`, `.nojekyll`) ke halaman itu. Klik **Commit changes**.
4. Buka **Settings → Pages**. Source: **Deploy from a branch**, Branch: **main**, folder **/ (root)** → **Save**. Tunggu 1–2 menit.

## Langkah 3 – Sambungkan ke Apps Script
1. Di repo, buka `osm/config.js` → ikon pensil → tempel link /exec OSM di antara tanda kutip:
   `window.GAS_URL = 'https://script.google.com/macros/s/XXXX/exec';` → **Commit changes**.
2. Lakukan hal yang sama di `commissioning/config.js` dengan link /exec Commissioning.

(Bila langkah 3 dilewati, aplikasi akan meminta link /exec saat pertama dibuka di tiap HP.)

## Langkah 4 – Instal di HP
- **Android (Chrome):** buka `https://NAMAANDA.github.io/triwisnna-app/`, pilih aplikasi, ketuk **📲 Pasang di HP** → **Instal**.
- **iPhone (Safari):** buka alamat yang sama, ketuk **Bagikan → Tambah ke Layar Utama**.

## Catatan
- Repo hanya berisi tampilan. PIN, kunci sinkron, dan data tetap di Apps Script dan Google Sheets.
- Tombol bookmark "Ambil Data" di komputer tetap berjalan seperti biasa, ke link /exec yang sama.
- Bila Index.html di Apps Script diubah lagi, folder aplikasi HP juga perlu diperbarui (minta Claude menyusun ulang lalu unggah ulang). `config.js` yang sudah diisi tidak perlu diubah.
- Aplikasi Apps Script lama (link /exec) tetap bisa dibuka seperti biasa.
