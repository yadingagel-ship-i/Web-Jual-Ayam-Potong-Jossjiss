# 🍗 Ayam Potong JOSJIS & Bu Imam — Dual-Lapak Web App (v5 Firebase Realtime)

Satu website modern untuk **2 Lapak Daging Ayam Potong Horen Segar** di Gg. XVI Ngagelrejo, Surabaya — dilengkapi **Pop-up Pilih Lapak di awal (Opsi A)** dan **1 Panel Admin Gabungan** di Firebase Realtime Database.

## 🏪 2 Lapak dalam 1 Website
1. **Lapak 1 — Lapak Ayah (Ayam Potong JOSJIS / Pak Yadi)**
   - **Alamat:** Ngagel Mulyo Gg. XVI No.121 (Depan Jual Sembako Mas Rian/Pak Bejo), Ngagelrejo, Kec. Wonokromo, Surabaya 60245
   - **Kontak:** `0857-3225-2033` (Pak Yadi)
   - **Fitur Lengkap:** Chat WA, Keranjang Belanja Multi-Item ala Shopee, Struk Masuk & Generator Struk Resmi, Grafik Harga, Poster WA, Ulasan Pelanggan, dan FiqBot AI.
   - **Node Firebase:** `/josjis_ayam_db.json` (data lama 100% utuh dan tidak berubah).

2. **Lapak 2 — Lapak Mbah (Ayam Potong Bu Imam)**
   - **Alamat:** Gg. XVI No.97, Ngagelrejo, Kec. Wonokromo, Kota Surabaya, Jawa Timur 60245
   - **Kontak:** `0812-3150-2778` (Bu Imam)
   - **Mode Khusus Telepon Langsung:** Semua tombol pesan langsung memanggil nomor telepon biasa (`tel:081231502778`) dalam 1 klik tanpa lewat ruang chat WA, dilengkapi **Kalkulator Hitung Belanja Mandiri** (agar pembeli mudah membacakan pesanan saat menelepon) dan tanpa kolom ulasan/chat yang berisiko tidak terbaca.
   - **Node Firebase:** `/bu_imam_ayam_db.json` (terpisah aman dari data Lapak Ayah).

## 🔐 Panel Admin Gabungan (1 Login untuk 2 Lapak)
- Login Admin (`Suyadi` / `suyadi123`) langsung menyediakan sakelar di bagian atas:
  - **Kelola Lapak Ayah (JOSJIS • No. 121)**
  - **Kelola Lapak Mbah (Bu Imam • No. 97)**
- Anda dapat mengatur harga/kg, status Tersedia/Habis, jam buka & Tutup Libur, Omzet/Laba Bersih, Poster Harga, dan Maintenance untuk kedua lapak dari satu tempat.
