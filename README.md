# 🦆 Bebek Smart POS
**Point of Sales System — Warung Nasi Bebek Mbak Tia**
*Jatinegara, Jakarta Timur*

> Tugas Kuliah Digital Office Innovations

---

## 📋 Deskripsi

Bebek Smart adalah aplikasi POS (Point of Sale) berbasis web untuk UMKM kuliner "Warung Nasi Bebek Mbak Tia". Menyediakan fitur lengkap untuk manajemen transaksi, stok, laporan keuangan, dan multi-platform order (GoFood, GrabFood, ShopeeFood).

**Versi ini adalah versi ONLINE** — bisa diakses lewat link dari device manapun (HP/laptop), dengan data tersimpan di database cloud.

---

## 🛠️ Stack Teknologi

| Layer     | Teknologi                          |
|-----------|-------------------------------------|
| Frontend  | React 18 + Vite + Tailwind CSS      |
| Backend   | Node.js + Express                   |
| Database  | PostgreSQL (Supabase)               |
| Hosting   | Vercel (frontend) + Render (backend)|
| Auth      | JWT (JSON Web Token)                |
| Charts    | Recharts                            |
| Icons     | Lucide React                        |

---

## ✨ Fitur Lengkap

- **🔐 Autentikasi** — Login dengan dua role: Admin & Kasir
- **📊 Dashboard** — Ringkasan harian, grafik pendapatan, alert stok menipis
- **🛒 Kasir / POS** — Transaksi cepat dengan keranjang belanja, struk digital
- **🍱 Menu & Stok** — CRUD menu, inventory tracking real-time, alert stok < 10
- **📈 Laporan** — Laporan harian, filter platform, grafik 7 hari, cetak laporan
- **👥 Manajemen User** — Tambah/hapus akun kasir (admin only)
- **🌐 Multi-Platform** — Offline, GoFood, GrabFood, ShopeeFood dalam satu layar
- **📱 Akses dari mana saja** — HP, tablet, laptop, asal ada internet
- **🕐 Zona waktu WIB** — Semua waktu transaksi dalam WIB (UTC+7)

---

## 🚀 Cara Deploy (Online)

Lihat panduan lengkap step-by-step di **[DEPLOY.md](./DEPLOY.md)**.

Ringkasannya:
1. Buat akun gratis di Supabase, Render, Vercel, GitHub
2. Upload kode ke GitHub (pakai GitHub Desktop, tanpa command line)
3. Setup database PostgreSQL di Supabase (otomatis dibuat tabelnya oleh aplikasi)
4. Deploy backend ke Render
5. Deploy frontend ke Vercel
6. Selesai — dapat link aplikasi yang bisa diakses dari mana saja

---

## 🖥️ Cara Jalankan Secara Lokal (Opsional, untuk testing)

Kalau ingin testing di komputer sendiri sebelum deploy:

### 1. Install Dependencies
```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Setup Environment Variables
Copy `backend/.env.example` jadi `backend/.env`, lalu isi `DATABASE_URL` dengan connection string Supabase kamu (lihat DEPLOY.md Bagian 3).

### 3. Jalankan
```bash
# Terminal 1 — Backend
cd backend
node server.js

# Terminal 2 — Frontend
cd frontend
npm run dev
```

### 4. Akses
Buka `http://localhost:5173`

> ⚠️ Backend tetap butuh koneksi internet karena database ada di Supabase (cloud).

---

## 🔑 Akun Default

| Role  | Username | Password  |
|-------|----------|-----------|
| Admin | `admin`  | `admin123`|
| Kasir | `kasir1` | `kasir123`|

---

## 📁 Struktur Project

```
bebek-smart/
├── backend/
│   ├── server.js              # Entry point Express server
│   ├── database.js             # Setup PostgreSQL + seed data
│   ├── .env.example             # Contoh environment variables
│   ├── middleware/
│   │   └── auth.js              # JWT middleware
│   ├── utils/
│   │   └── asyncHandler.js       # Helper error handling async
│   └── routes/
│       ├── auth.js              # Login, verify token
│       ├── menu.js              # CRUD menu
│       ├── transaksi.js         # Buat & lihat transaksi
│       ├── laporan.js           # Dashboard & laporan keuangan
│       └── user.js              # Manajemen user
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Kasir.jsx
│   │   │   ├── Menu.jsx
│   │   │   ├── Laporan.jsx
│   │   │   └── Users.jsx
│   │   ├── components/
│   │   │   └── Layout.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx              # Konfigurasi API URL
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── DEPLOY.md                   # Panduan deploy online lengkap
└── README.md
```

---

## 🍽️ Daftar Menu Default

| Menu              | Harga     | Kategori |
|-------------------|-----------|----------|
| Nasi Bebek Goreng | Rp 25.000 | Makanan  |
| Nasi Bebek Bakar  | Rp 27.000 | Makanan  |
| Nasi Bebek Crispy | Rp 28.000 | Makanan  |
| Nasi Ayam Goreng  | Rp 20.000 | Makanan  |
| Es Teh Manis      | Rp 5.000  | Minuman  |
| Es Jeruk          | Rp 7.000  | Minuman  |
| Air Mineral       | Rp 3.000  | Minuman  |

---

## 🌐 API Endpoints

| Method | Endpoint                    | Deskripsi                |
|--------|-----------------------------|---------------------------|
| POST   | `/api/auth/login`           | Login user                |
| GET    | `/api/auth/me`               | Cek token                 |
| GET    | `/api/menu`                  | Daftar menu               |
| POST   | `/api/menu`                  | Tambah menu (admin)       |
| PUT    | `/api/menu/:id`               | Edit menu (admin)         |
| DELETE | `/api/menu/:id`               | Hapus menu (admin)        |
| GET    | `/api/transaksi`              | Daftar transaksi          |
| GET    | `/api/transaksi/today`        | Transaksi hari ini        |
| POST   | `/api/transaksi`              | Buat transaksi baru       |
| GET    | `/api/laporan/dashboard`       | Data dashboard            |
| GET    | `/api/laporan/harian`          | Laporan harian            |
| GET    | `/api/laporan/chart/revenue`    | Data grafik 7 hari        |
| GET    | `/api/users`                   | Daftar user (admin)       |
| POST   | `/api/users`                   | Tambah user (admin)       |
| DELETE | `/api/users/:id`                | Hapus user (admin)        |

---

## 🎨 Desain

- **Warna Utama**: Oranye (`#F97316`) — hangat dan mencerminkan brand kuliner
- **Font**: Sora (display) + Plus Jakarta Sans (body)
- **UI**: Sidebar navigasi, card-based layout, responsive untuk mobile/tablet
- **Animasi**: Fade-in, slide-in transisi halaman yang smooth

---

## 📝 Catatan Penting

- Database PostgreSQL otomatis dibuat tabelnya saat backend pertama kali jalan (lihat `database.js`)
- Stok otomatis berkurang setiap transaksi selesai
- Semua waktu transaksi disimpan & ditampilkan dalam WIB (UTC+7)
- Token JWT berlaku selama 8 jam
- Server backend (Render free tier) tidur setelah 15 menit tidak diakses — butuh ~10-50 detik untuk bangun lagi

---

*Dibuat untuk Tugas Kuliah Digital Office Innovations © 2024*
