# 🍗 Ayam Potong JOSJIS (Lapak Ayam Potong Jossjiss) — Firebase Realtime Web App (Clean Edition)

Website penjualan **khusus daging ayam potong horen (broiler) segar** yang 100% terhubung ke **Firebase Realtime Database** (`https://ayam-potong-josjis-default-rtdb.asia-southeast1.firebasedatabase.app/josjis_ayam_db.json`), tanpa XAMPP dan tanpa LocalStorage.

## ✨ Fitur Utama
- **12 Potongan Ayam Potong Horen Segar** (termasuk Kepala Ayam, Paha Fillet, Usus Bersih, dan Dada Utuh) (Deskripsi, Manfaat Kesehatan, Kandungan Gizi per 100g, dan pesan langsung via WhatsApp tanpa tanda seru).
- **12 Resep Makanan Olahan Ayam** (lengkap untuk seluruh 12 potongan termasuk Kepala Ayam Bacem, Chicken Teriyaki Paha Fillet, Usus Crispy Daun Jeruk, dan Opor Ayam Kuning Dada Utuh) (hanya informasi resep, bahan, langkah memasak, dan tips — tanpa tombol pesan bahan makanan).
- **Data Awal 100% Clean (Nol):**
  - **Omzet & Laba Bersih** dimulai dari **Rp 0 (kosong)**, dilengkapi tombol hapus satu per satu maupun **Reset Semua Omzet** ke nol.
  - **Ulasan Pelanggan** dimulai dari **0 ulasan (kosong)**, dilengkapi tombol hapus satu per satu maupun **Hapus Semua Ulasan**.
- **Panel Admin (`Suyadi` / `suyadi123`):** Ubah harga/kg, status Tersedia/Habis, atur jam buka/tutup & mode **TUTUP LIBUR**, catat/reset Omzet & Laba Bersih, moderasi ulasan, dan generate Poster Harga WA (.PNG) otomatis.
- **Mode Maintenance / Web Dalam Perbaikan:** Dapat dihidupkan atau dimatikan langsung dari Panel Admin (pilihan *Bisa Akses Web Tanpa Bisa Beli* atau *Kunci Penuh Layar Perbaikan*) dan langsung tersinkron ke Firebase.
- **Status Otomatis/Manual (Tersedia / Habis):** Saat lapak tutup atau tutup libur, status produk otomatis berubah menjadi **Habis** (dapat diganti ke mode Manual di Panel Admin).
- **Ganti Foto Lapak (Hero) & Logo Web:** Langsung dari Panel Admin dan tersinkron otomatis ke Firebase.
- **Info Ambil Langsung di Lapak:** Seluruh halaman web, poster harga, ChatBot AI, dan pesan WA otomatis mencantumkan keterangan tidak menerima pengiriman (pembeli datang langsung ke lapak).
