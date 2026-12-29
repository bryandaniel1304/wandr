# Wandr - Flutter Mobile App

Aplikasi mobile Wandr dibangun dengan Flutter dan Dart, mereplikasi seluruh alur dari versi React Native dengan estetika modern, micro-animation, dynamic route map painting, dan integrasi backend API.

## Struktur Proyek

```
mobile_flutter/
├── lib/
│   ├── main.dart                      # Inisialisasi, Theme, Auth Gate
│   ├── theme/
│   │   ├── wandr_colors.dart          # Palet warna kurasi (Navy, Coral, Green, etc.)
│   │   └── wandr_theme.dart           # Konfigurasi ThemeData & Plus Jakarta Sans
│   ├── models/
│   │   ├── user.dart                  # Model pengguna (Role: user / planner)
│   │   ├── vibe.dart                  # Model suasana Jakarta
│   │   ├── package.dart               # Paket & detail perhentian destinasi
│   │   ├── booking.dart               # Itinerary, status reservasi & reminder
│   │   ├── quote.dart                 # Perhitungan tier Wandr Plan vs Wandr Full
│   │   ├── chat_message.dart          # Pesan chat & lampiran draf itinerary
│   │   └── conversation.dart          # Ringkasan percakapan klien / planner
│   ├── services/
│   │   ├── api_service.dart           # HTTP client ke API Express & SQLite
│   │   ├── auth_service.dart          # Autentikasi & penyimpanan sesi token
│   │   └── selection_service.dart     # Navigasi antar tab & pemilihan rencana aktif
│   ├── utils/
│   │   └── formatters.dart            # Format Rupiah, tanggal Indonesia & jam WIB
│   ├── widgets/
│   │   ├── wandr_logo.dart            # Logo gradien, Wordmark & Avatar inisial
│   │   ├── ui_components.dart         # WandrButton, Pill, Badge, EmptyState
│   │   ├── package_card.dart          # Kartu paket kurasi dengan rating & durasi
│   │   ├── map_route.dart             # CustomPainter rute Jakarta & pin bernomor
│   │   ├── itinerary_view.dart        # Tampilan linimasa agenda & modal sheet
│   │   └── chat_thread.dart           # Thread pesan langsung dengan Sarah/Klien
│   └── screens/
│       ├── login_screen.dart          # Masuk instan Raka / Sarah, email & set server
│       ├── main_navigation_screen.dart# Navigasi 5 tab (Beranda, Jelajah, Rencana, Chat, Profil)
│       ├── home_screen.dart           # Beranda tamu (Hero banner) & Beranda planner (Antrean)
│       ├── explore_screen.dart        # Pencarian & filter suasana paket
│       ├── plan_screen.dart           # Linimasa rencana aktif & kartu bayar
│       ├── chat_screen.dart           # Daftar chat & pesan revisi planner
│       ├── profile_screen.dart        # Profil, catatan planner & tombol keluar
│       ├── package_detail_screen.dart # Detail paket & pemilih tanggal/jumlah orang
│       ├── create_plan_wizard_screen.dart # 4 langkah buat rencana & simulasi bayar
│       └── manage_reservation_screen.dart # Mode planner untuk ubah status reservasi
```

## Cara Menjalankan

Pastikan backend API sudah berjalan di `http://localhost:8787` (dari root proyek: `npm run api`).

### 1. Jalankan di macOS Desktop
```bash
cd mobile_flutter
flutter run -d macos
```

### 2. Jalankan di Android Emulator atau iOS Simulator
```bash
cd mobile_flutter
flutter run
```

### Akun Demo
- **Pemesan (Raka)**: `raka@wandr.id` / `wandr123`
- **Planner (Sarah)**: `sarah@wandr.id` / `wandr123`
