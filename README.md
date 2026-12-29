# Wandr

Wandr adalah layanan perencana kegiatan seharian di Jakarta. Kamu yang bertemu, biar kami yang merencanakan.

Pengguna meminta rencana sehari untuk pasangan, teman, keluarga, atau wisatawan. Planner menyusunnya. Ada dua tingkat layanan:

- **Wandr Plan** (Rp 49.000) menyusun itinerary, rekomendasi tempat, rute, dan estimasi biaya, plus satu kali revisi.
- **Wandr Full** (Rp 149.000 + biaya kegiatan) menambahkan reservasi, tiket, transport antar lokasi, dan planner yang siaga di hari-H.

Aplikasi ini mencakup beranda, jelajah paket, alur buat rencana (suasana, preferensi, layanan, pembayaran), itinerary langsung dengan peta rute dan status reservasi, chat dengan planner, profil, serta mode planner untuk mengubah status reservasi. Data paket, booking, pesan, dan status tinggal di API, bukan hanya di klien.

## Menjalankan API

Butuh Node.js 22 atau lebih baru (`node:sqlite` sudah termasuk).

```bash
cd server
npm install
npm start
```

API mendengar di `http://0.0.0.0:8787`. Database SQLite dibuat otomatis di `server/data/wandr.db` dan diisi data Jakarta saat pertama kali jalan. Untuk mengulang dari awal, hapus file itu lalu jalankan lagi.

Tes alur (login, kuotasi, bayar, revisi chat, ubah status planner):

```bash
cd server
npm test
```

## Menjalankan aplikasi

Kliennya Expo (React Native) dan bisa dibuka di Expo Go atau di browser.

```bash
cd mobile
npm install
```

Browser:

```bash
npm run web
```

Itu menjalankan Expo di [http://127.0.0.1:43123](http://127.0.0.1:43123). Layar lebar menampilkan aplikasi di dalam bingkai ponsel.

Expo Go:

```bash
npx expo start
```

Pindai kode QR dengan Expo Go. Di ponsel, `localhost` menunjuk ke ponsel itu sendiri, jadi arahkan aplikasi ke komputer Anda:

```bash
# mobile/.env
EXPO_PUBLIC_API_URL=http://<alamat-LAN-komputer>:8787
```

Contoh: `http://192.168.1.20:8787`. Android emulator biasanya memakai `http://10.0.2.2:8787`. Alamat server juga bisa diubah dari layar masuk lewat "Atur alamat server".

## Akun demo

Kata sandi keduanya `wandr123`.

| Peran | Email | Yang terlihat |
| --- | --- | --- |
| Pemesan | `raka@wandr.id` | Raka & Nadia, dengan rencana Sunset Date yang sudah dibayar dan percakapan bersama Sarah |
| Planner | `sarah@wandr.id` | Antrean rencana, kelola status reservasi, dan chat klien |

## Pembayaran disimulasikan

Tidak ada uang yang ditarik. Layar bayar hanya memilih QRIS, e-wallet, virtual account, atau kartu. Nomor kartu, CVV, dan kredensial e-wallet tidak diminta dan tidak disimpan.

`server/src/payment.js` mengekspor `charge()`. Implementasi sekarang mengembalikan sukses palsu dengan `provider: "simulated"` dan status `settlement` (istilah yang sama dipakai Midtrans). Untuk menyambungkan provider sungguhan:

1. Ganti isi `charge()` dengan panggilan Snap atau Core API. Pakai `reference` sebagai `order_id`.
2. Jangan kirim nomor kartu ke Wandr. Biarkan provider yang menokenkannya.
3. Saat notifikasi berstatus `settlement` atau `capture`, teruskan ke jalur yang sama dengan `payBooking()` di `server/src/store.js`.

Metode dipetakan ke jenis pembayaran provider: `qris`, `ewallet`, `bank_transfer`, `credit_card`.

Chat planner juga disimpan di database. Balasan Sarah mengikuti isi pesan (ganti museum, turunkan estimasi, geser jam, tambah taman, dan seterusnya) dan mengubah itinerary atau catatan revisi yang benar-benar tersimpan. Pengingat 30 menit sebelum agenda tampil di itinerary. Notifikasi push tidak dikirim.

## Isi repo

- `mobile/` aplikasi Expo
- `server/` API Express dan SQLite
