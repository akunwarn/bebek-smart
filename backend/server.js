require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { initDatabase, dbRun, dbGet, dbAll } = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;

// ===== CORS — izinkan localhost (dev) + URL frontend production (Vercel) =====
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // izinkan request tanpa origin (contoh: health check, curl, server-to-server)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Ditolak oleh kebijakan CORS'));
    }
  },
  credentials: true,
}));
app.use(express.json());

// Root & health check (Render memanggil ini untuk cek server hidup)
app.get('/', (req, res) => {
  res.json({ status: 'ok', app: 'Bebek Smart POS API', version: '2.0.0' });
});
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'Bebek Smart POS', version: '2.0.0', db: 'PostgreSQL' });
});

// ===== Inisialisasi database lalu pasang semua route =====
initDatabase().then((db) => {
  app.use('/api/auth', require('./routes/auth')({ db, dbGet }));
  app.use('/api/menu', require('./routes/menu')({ db, dbRun, dbGet, dbAll }));
  app.use('/api/transaksi', require('./routes/transaksi')({ db, dbRun, dbGet, dbAll }));
  app.use('/api/laporan', require('./routes/laporan')({ db, dbGet, dbAll }));
  app.use('/api/users', require('./routes/user')({ db, dbRun, dbGet, dbAll }));

  // Error handler terakhir
  app.use((err, req, res, next) => {
    console.error('❌ Error:', err.message);
    if (res.headersSent) return next(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server: ' + err.message });
  });

  app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════╗
║       🦆 BEBEK SMART POS SERVER       ║
║     Warung Nasi Bebek Mbak Tia        ║
╠════════════════════════════════════════╣
║  Server running on port ${PORT}
║  Database: PostgreSQL (cloud)
╚════════════════════════════════════════╝
    `);
  });
}).catch(err => {
  console.error('❌ Gagal inisialisasi database:', err.message);
  process.exit(1);
});

module.exports = app;
