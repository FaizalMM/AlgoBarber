# AlgoBarber — Smart Barber, Smarter You.

Platform web pemesanan dan simulasi gaya rambut berbasis kecerdasan buatan yang dibangun dengan **Next.js (App Router)**, **Tailwind CSS**, dan **MediaPipe FaceLandmarker (Client-Side)** sesuai panduan WBS dan laporan proyek `Laporan_Schedule_AlgoBarber.docx` (Kelompok 5, S1 Teknik Informatika UNESA).

## Modul & Fitur Utama (WBS 4.2 – 4.7)

1. **Modul Authentication (`4.2`)** — [`/login`](src/app/login/page.tsx)
   - Registrasi & login dengan hashing `crypto.scrypt` dan session cookie HMAC-SHA256.
   - Pemisahan peran `pelanggan` dan `admin` (RBAC).
   - Penanganan error kredensial salah (`4.2.2-c`) serta tombol akses cepat akun demo.

2. **Modul Layanan & Profil Usaha (`4.3`)** — [`/`](src/app/page.tsx), [`/layanan`](src/app/layanan/page.tsx)
   - Katalog layanan terkurasi (*Signature Precision Cut*, *Beard Grooming & Sculpt*, *Complete Gentleman Package*, *Executive Wash & Styling*) lengkap dengan tarif, estimasi durasi, dan fitur layanan.
   - Profil AlgoBarber Studio (alamat, jam operasional, fasilitas, dan rating).

3. **Modul Smart Booking (`4.4`)** — [`/booking`](src/app/booking/page.tsx), [`/dashboard`](src/app/dashboard/page.tsx)
   - Pemilihan satu atau beberapa layanan sekaligus dengan kalkulasi total durasi dan tarif otomatis (`4.4.2-a`).
   - Kalender ketersediaan slot satu antrean (`4.4.3-a`) dengan validasi bentrok slot berdasarkan total durasi layanan (`4.4.3-b`).
   - Pembatalan booking yang otomatis membebaskan slot (`4.4.2-b`), riwayat pesanan, serta aturan pembatalan langsung bila terlambat melebihi 2 antrean (`4.4.2-c`).

4. **Modul Dasbor Admin / Tukang Cukur (`4.5`)** — [`/admin`](src/app/admin/page.tsx)
   - Estimasi waktu tunggu real-time dan indikator keramaian (`Sepi`, `Sedang`, `Ramai`) (`4.5.2`).
   - Input Walk-in Cepat (`4.5.1-a`, `4.5.3-b`) yang langsung masuk ke jadwal bebas bentrok.
   - Manajemen perubahan status pemesanan, pencatatan keterlambatan, CRUD layanan (*Kelola Layanan*), dan laporan analitik.

5. **Modul Deteksi Bentuk Wajah AI (`4.6` & Privasi `3.4`)** — [`/ai-hairstyle`](src/app/ai-hairstyle/page.tsx)
   - Persetujuan kamera eksplisit & pemrosesan **100% di sisi klien (browser)** tanpa mengunggah foto wajah ke server (`3.4-a`, `3.4-b`).
   - Mendukung kamera langsung, upload foto, sampel potret, serta opsi pilih bentuk wajah manual (`4.6.1-c`).
   - Pencocokan kategori bentuk wajah (`Oval`, `Bulat`, `Kotak`, `Diamond`, `Hati`, `Oblong`) dengan katalog gaya rambut dan indikator kecocokan (`% Match`).

6. **Modul Pembayaran (`4.7`)** — [`/booking`](src/app/booking/page.tsx), [`/admin`](src/app/admin/page.tsx)
   - Perhitungan nominal otomatis, pilihan metode (`QRIS`, `Transfer Bank`, `E-Wallet`, `Tunai`), tampilan QRIS, dan pengelolaan status pembayaran di dasbor admin.

## Menjalankan Proyek

```bash
npm install
npm test
npm run dev
```

Buka `http://localhost:3000` di browser.

## Akun Demo

- **Pelanggan**: `andi@algobarber.id` / `pelanggan123`
- **Admin / Tukang Cukur**: `admin@algobarber.id` / `admin123`
