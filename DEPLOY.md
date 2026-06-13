# 🌐 Panduan Deploy Bebek Smart ke Internet (Online)

Panduan ini menjelaskan cara membuat **Bebek Smart bisa diakses lewat link**, dari HP/laptop manapun, kapan saja — tanpa perlu CMD atau file BAT lagi.

Semua layanan yang dipakai **gratis** (cukup untuk demo tugas kuliah).

---

## Gambaran Besar

Kita akan pakai 3 layanan gratis:

| Layanan | Fungsi | Untuk Bagian |
|---|---|---|
| **Supabase** | Database online (pengganti file `.db`) | Database |
| **Render** | Menjalankan backend (Node.js) | Backend |
| **Vercel** | Menjalankan frontend (React) | Frontend |

Selain itu butuh **GitHub** untuk menyimpan kode (Render & Vercel mengambil kode dari GitHub).

**Total waktu pengerjaan**: sekitar 45-60 menit untuk pertama kali.

---

# BAGIAN 1 — Siapkan Akun (10 menit)

Buat 4 akun ini dulu (semua gratis, bisa daftar pakai akun Google):

1. **GitHub** → https://github.com/signup
2. **Supabase** → https://supabase.com (klik "Start your project", login pakai GitHub)
3. **Render** → https://render.com (klik "Get Started", login pakai GitHub)
4. **Vercel** → https://vercel.com (klik "Sign Up", login pakai GitHub)

> 💡 Login semuanya pakai akun GitHub yang sama supaya prosesnya lebih cepat (tidak perlu isi form lagi).

---

# BAGIAN 2 — Upload Kode ke GitHub (10 menit)

Kita pakai **GitHub Desktop** — aplikasi dengan tampilan klik-klik, tidak perlu mengetik perintah git.

### 2.1 Install GitHub Desktop
Download di **https://desktop.github.com** → install seperti biasa → buka aplikasinya → login dengan akun GitHub kamu.

### 2.2 Tambahkan folder bebek-smart sebagai repository
1. Di GitHub Desktop, klik menu **File → Add Local Repository**
2. Pilih folder `D:\bebek-smart`
3. Kalau muncul tulisan "This directory does not appear to be a Git repository", klik **"create a repository"**
4. Klik **Create Repository**

### 2.3 Publish ke GitHub
1. Klik tombol biru **Publish repository** di kanan atas
2. Nama repository: `bebek-smart` (atau bebas)
3. **Hilangkan centang** "Keep this code private" kalau ingin gratis tanpa batasan (atau biarkan tercentang, Render & Vercel tetap bisa akses repo private kamu)
4. Klik **Publish Repository**

Selesai! Kode kamu sekarang ada di `https://github.com/USERNAME-KAMU/bebek-smart`

> 📝 **Catatan**: setiap kali kamu mengubah kode lagi nanti, buka GitHub Desktop → akan terlihat perubahan → tulis ringkasan di kolom kiri bawah → klik **Commit** → klik **Push origin**. Render dan Vercel akan otomatis update sendiri.

---

# BAGIAN 3 — Setup Database di Supabase (10 menit)

### 3.1 Buat Project Baru
1. Login ke https://supabase.com/dashboard
2. Klik **New Project**
3. Isi:
   - **Name**: `bebek-smart`
   - **Database Password**: buat password yang kuat → **SIMPAN password ini**, akan dipakai nanti
   - **Region**: pilih `Southeast Asia (Singapore)` (paling dekat ke Indonesia)
4. Klik **Create new project** → tunggu 1-2 menit sampai project siap

### 3.2 Ambil Connection String
1. Di sidebar kiri, klik ikon **Settings** (gerigi) → **Database**
2. Scroll ke bagian **Connection String** → pilih tab **URI**
3. Copy connection string-nya, bentuknya seperti:
   ```
   postgresql://postgres.xxxxxxxxxxxx:[YOUR-PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres
   ```
4. **Ganti `[YOUR-PASSWORD]`** dengan password yang kamu buat di langkah 3.1

   Hasil akhirnya kira-kira:
   ```
   postgresql://postgres.xxxxxxxxxxxx:PasswordKamu123@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres
   ```

5. **Simpan baris ini** di Notepad — ini adalah `DATABASE_URL` yang akan dipakai di Bagian 4

> ℹ️ Kamu tidak perlu membuat tabel manual — aplikasi Bebek Smart akan **otomatis membuat semua tabel dan data awal** saat backend pertama kali jalan.

---

# BAGIAN 4 — Deploy Backend ke Render (15 menit)

### 4.1 Buat Web Service Baru
1. Login ke https://dashboard.render.com
2. Klik **New +** → **Web Service**
3. Pilih **Build and deploy from a Git repository** → klik **Next**
4. Cari dan pilih repository `bebek-smart` kamu → klik **Connect**

### 4.2 Konfigurasi
Isi form dengan persis seperti ini:

| Field | Isi |
|---|---|
| **Name** | `bebek-smart-api` (atau bebas, ini jadi bagian dari URL) |
| **Region** | `Singapore` |
| **Branch** | `main` |
| **Root Directory** | `backend` |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `node server.js` |
| **Instance Type** | `Free` |

### 4.3 Environment Variables
Scroll ke bawah ke bagian **Environment Variables** → klik **Add Environment Variable**, tambahkan 3 baris ini:

| Key | Value |
|---|---|
| `DATABASE_URL` | (paste connection string dari Supabase, Bagian 3.2) |
| `JWT_SECRET` | ketik teks acak apa saja, minimal 20 karakter, contoh: `bebeksmart2024rahasiaJWTkuat99` |
| `FRONTEND_URL` | sementara isi `https://bebek-smart.vercel.app` (nanti kita update lagi setelah deploy frontend) |

### 4.4 Deploy!
Klik **Create Web Service** di paling bawah.

Render akan mulai build (sekitar 2-5 menit). Tunggu sampai status berubah jadi **"Live"** dengan tulisan hijau.

### 4.5 Catat URL Backend
Di bagian atas halaman, akan terlihat URL seperti:
```
https://bebek-smart-api.onrender.com
```
**Simpan URL ini** — akan dipakai di Bagian 5.

### 4.6 Tes Backend
Buka URL itu di browser, tambahkan `/api/health` di belakangnya:
```
https://bebek-smart-api.onrender.com/api/health
```
Kalau muncul tulisan seperti `{"status":"ok","app":"Bebek Smart POS"...}` → **backend berhasil online!** 🎉

> ⚠️ **Tentang "Sleep Mode"**: paket gratis Render akan "tidur" otomatis kalau tidak diakses selama 15 menit. Saat ada yang mengakses lagi, server butuh **10-50 detik untuk bangun**. Ini normal — aplikasi sudah dibuat untuk menampilkan pesan "Server sedang dibangunkan..." saat ini terjadi. **Sebelum presentasi, buka link aplikasi 2-3 menit lebih awal supaya server sudah "bangun".**

---

# BAGIAN 5 — Deploy Frontend ke Vercel (10 menit)

### 5.1 Import Project
1. Login ke https://vercel.com/dashboard
2. Klik **Add New...** → **Project**
3. Cari repository `bebek-smart` → klik **Import**

### 5.2 Konfigurasi
Di halaman konfigurasi:

| Field | Isi |
|---|---|
| **Framework Preset** | `Vite` (biasanya otomatis terdeteksi) |
| **Root Directory** | klik **Edit** → pilih `frontend` |
| **Build Command** | `npm run build` (biasanya sudah otomatis) |
| **Output Directory** | `dist` (biasanya sudah otomatis) |

### 5.3 Environment Variables
Klik **Environment Variables** → tambahkan:

| Key | Value |
|---|---|
| `VITE_API_URL` | URL backend dari Render (Bagian 4.5), contoh: `https://bebek-smart-api.onrender.com` |

### 5.4 Deploy!
Klik **Deploy**. Tunggu 1-3 menit.

Setelah selesai, Vercel akan menampilkan link seperti:
```
https://bebek-smart.vercel.app
```

**Ini adalah link aplikasi Bebek Smart kamu!** 🎉

---

# BAGIAN 6 — Hubungkan Backend ↔ Frontend (5 menit)

Terakhir, update `FRONTEND_URL` di Render dengan URL Vercel yang asli (yang tadi di Bagian 4.3 masih sementara):

1. Buka https://dashboard.render.com → pilih service `bebek-smart-api`
2. Klik tab **Environment** di sidebar
3. Edit `FRONTEND_URL` → ganti dengan URL Vercel asli, contoh: `https://bebek-smart.vercel.app`
4. Klik **Save Changes** → Render akan otomatis restart (1-2 menit)

---

# ✅ SELESAI! Cara Pakai

Buka link Vercel kamu (contoh `https://bebek-smart.vercel.app`) di browser HP atau laptop manapun, dari jaringan apapun (tidak perlu WiFi yang sama).

**Login** dengan akun yang sama seperti sebelumnya:
- Admin: `admin` / `admin123`
- Kasir: `kasir1` / `kasir123`

---

# 🔄 Kalau Ada Revisi Kode Lagi

1. Edit file seperti biasa di folder `D:\bebek-smart`
2. Buka **GitHub Desktop** → akan muncul daftar file yang berubah
3. Tulis ringkasan perubahan di kolom kiri bawah (contoh: "perbaiki tampilan laporan")
4. Klik **Commit to main** → klik **Push origin**
5. Render & Vercel akan **otomatis build ulang** dalam 1-3 menit — tidak perlu setting apapun lagi

---

# 🛟 Troubleshooting

**"Failed to fetch" / tidak bisa login di Vercel**
- Cek apakah backend Render statusnya "Live" (bukan "Deploy failed")
- Cek `VITE_API_URL` di Vercel sudah benar dan **tanpa garis miring di akhir** (`https://xxx.onrender.com`, bukan `https://xxx.onrender.com/`)
- Cek `FRONTEND_URL` di Render sudah sesuai dengan URL Vercel yang asli

**Render gagal build, error "DATABASE_URL belum diset"**
- Pastikan environment variable `DATABASE_URL` di Render sudah diisi dan password Supabase-nya benar (tidak ada `[YOUR-PASSWORD]` yang belum diganti)

**Render gagal konek database**
- Pastikan pakai connection string dari Supabase tab **"URI"** (bukan yang lain)
- Pastikan password tidak ada karakter spesial yang bermasalah (kalau password ada karakter `@`, `#`, `:` dll, sebaiknya buat ulang password tanpa karakter spesial)

**Loading lama sekali saat pertama buka**
- Normal — Render sedang membangunkan server dari sleep mode. Tunggu 10-50 detik, refresh halaman.

**Mau lihat data langsung di database**
- Di Supabase Dashboard → menu **Table Editor** di sidebar kiri → bisa lihat/edit data tabel `users`, `menu`, `transaksi`, dll langsung dari browser

---

# 📱 Akses dari Android/iOS

Karena sekarang berupa link biasa, tinggal buka link Vercel di browser HP (Chrome/Safari) — sudah responsive dan bisa dipakai langsung. Bisa juga di-"Add to Home Screen" agar muncul seperti ikon aplikasi.

---

# 💾 Tentang Data & Backup

Semua data (menu, transaksi, user) sekarang tersimpan di **Supabase**, bukan file lokal lagi. Artinya:
- Data otomatis tersimpan online setiap kali ada transaksi
- Bisa diakses dari device manapun dengan data yang **sama persis** (tidak perlu copy file `.db` lagi)
- Untuk backup: Supabase Dashboard → **Database → Backups** (otomatis ada backup harian di paket gratis)

---

# 🆚 Perbandingan dengan Versi Lokal (Sebelumnya)

| | Versi Lokal (lama) | Versi Online (baru) |
|---|---|---|
| Akses | Hanya di komputer yang jalankan BAT | Link, dari mana saja |
| Internet | Tidak perlu | **Wajib** (backend & database online) |
| Data | File `.db` di komputer | Database cloud (Supabase) |
| Multi-device | Perlu copy file `.db` manual | Otomatis sama di semua device |

> 💡 ZIP versi lokal yang sebelumnya kamu download **tetap bisa dipakai sebagai cadangan** kalau saat presentasi internet benar-benar tidak ada.
