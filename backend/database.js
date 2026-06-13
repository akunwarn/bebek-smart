const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

// ===== Helper waktu WIB (UTC+7) =====
function nowWIB() {
  return new Date(Date.now() + 7 * 60 * 60 * 1000);
}
function pad(n) { return String(n).padStart(2, '0'); }
function formatWIB(d) {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
}
function nowWIBString() { return formatWIB(nowWIB()); }

// ===== Konversi placeholder `?` (gaya SQLite) menjadi `$1, $2, ...` (gaya PostgreSQL) =====
function convertPlaceholders(sql) {
  let i = 0;
  return sql.replace(/\?/g, () => `$${++i}`);
}

// ===== Wrapper query, dibuat ASYNC karena driver PostgreSQL bekerja secara async =====
async function dbRun(pool, sql, params = []) {
  const pgSql = convertPlaceholders(sql);
  return pool.query(pgSql, params);
}
async function dbGet(pool, sql, params = []) {
  const pgSql = convertPlaceholders(sql);
  const result = await pool.query(pgSql, params);
  return result.rows[0] || null;
}
async function dbAll(pool, sql, params = []) {
  const pgSql = convertPlaceholders(sql);
  const result = await pool.query(pgSql, params);
  return result.rows;
}

async function initDatabase() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL belum diset! Tambahkan environment variable DATABASE_URL berisi connection string PostgreSQL (contoh dari Supabase).');
  }

  const isLocal = /localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL);
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });

  // Tes koneksi awal — kasih pesan error yang jelas kalau gagal
  try {
    await pool.query('SELECT 1');
  } catch (err) {
    throw new Error('Gagal konek ke database PostgreSQL. Periksa DATABASE_URL. Detail: ' + err.message);
  }

  // ===== Buat tabel =====
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      created_at TEXT DEFAULT ''
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS menu (
      id SERIAL PRIMARY KEY,
      nama TEXT NOT NULL,
      harga INTEGER NOT NULL,
      stok INTEGER NOT NULL DEFAULT 0,
      kategori TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'tersedia',
      created_at TEXT DEFAULT '',
      updated_at TEXT DEFAULT ''
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS transaksi (
      id SERIAL PRIMARY KEY,
      kode_transaksi TEXT UNIQUE NOT NULL,
      nama_pelanggan TEXT,
      platform TEXT NOT NULL DEFAULT 'offline',
      metode_pembayaran TEXT NOT NULL,
      total INTEGER NOT NULL,
      bayar INTEGER,
      kembalian INTEGER DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'selesai',
      kasir_id INTEGER NOT NULL REFERENCES users(id),
      kasir_nama TEXT,
      created_at TEXT NOT NULL
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS transaksi_detail (
      id SERIAL PRIMARY KEY,
      transaksi_id INTEGER NOT NULL REFERENCES transaksi(id),
      menu_id INTEGER NOT NULL,
      menu_nama TEXT NOT NULL,
      harga INTEGER NOT NULL,
      jumlah INTEGER NOT NULL,
      subtotal INTEGER NOT NULL
    );
  `);

  // ===== Seed data kalau tabel users masih kosong =====
  const userCount = await dbGet(pool, 'SELECT COUNT(*) as count FROM users');
  if (parseInt(userCount.count) === 0) {
    console.log('🌱 Seeding database...');

    const ts = nowWIBString();
    const adminPass = bcrypt.hashSync('admin123', 10);
    const kasirPass = bcrypt.hashSync('kasir123', 10);

    await dbRun(pool, 'INSERT INTO users (username, password, name, role, created_at) VALUES (?, ?, ?, ?, ?)', ['admin', adminPass, 'Mbak Tia (Admin)', 'admin', ts]);
    await dbRun(pool, 'INSERT INTO users (username, password, name, role, created_at) VALUES (?, ?, ?, ?, ?)', ['kasir1', kasirPass, 'Budi Santoso', 'kasir', ts]);

    const menuItems = [
      ['Nasi Bebek Goreng', 25000, 50, 'Makanan'],
      ['Nasi Bebek Bakar', 27000, 50, 'Makanan'],
      ['Nasi Bebek Crispy', 28000, 50, 'Makanan'],
      ['Nasi Ayam Goreng', 20000, 50, 'Makanan'],
      ['Es Teh Manis', 5000, 50, 'Minuman'],
      ['Es Jeruk', 7000, 50, 'Minuman'],
      ['Air Mineral', 3000, 50, 'Minuman'],
    ];
    for (const [nama, harga, stok, kategori] of menuItems) {
      await dbRun(pool,
        'INSERT INTO menu (nama, harga, stok, kategori, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [nama, harga, stok, kategori, 'tersedia', ts, ts]
      );
    }

    // ===== Transaksi dummy untuk demo laporan =====
    const dummyTrx = [
      { kode: 'TRX-DEMO-001', pelanggan: 'Pak Hendra', platform: 'offline', metode: 'tunai', total: 52000, bayar: 55000, kembalian: 3000, jamLalu: 5,
        items: [{ mid: 1, nama: 'Nasi Bebek Goreng', harga: 25000, qty: 1 }, { mid: 2, nama: 'Nasi Bebek Bakar', harga: 27000, qty: 1 }] },
      { kode: 'TRX-DEMO-002', pelanggan: 'Customer GoFood', platform: 'gofood', metode: 'transfer', total: 56000, bayar: 56000, kembalian: 0, jamLalu: 4,
        items: [{ mid: 3, nama: 'Nasi Bebek Crispy', harga: 28000, qty: 2 }] },
      { kode: 'TRX-DEMO-003', pelanggan: 'Bu Ratna', platform: 'offline', metode: 'qris', total: 30000, bayar: 30000, kembalian: 0, jamLalu: 3,
        items: [{ mid: 4, nama: 'Nasi Ayam Goreng', harga: 20000, qty: 1 }, { mid: 6, nama: 'Es Jeruk', harga: 7000, qty: 1 }, { mid: 7, nama: 'Air Mineral', harga: 3000, qty: 1 }] },
      { kode: 'TRX-DEMO-004', pelanggan: 'GrabFood Order', platform: 'grabfood', metode: 'transfer', total: 52000, bayar: 52000, kembalian: 0, jamLalu: 2,
        items: [{ mid: 1, nama: 'Nasi Bebek Goreng', harga: 25000, qty: 1 }, { mid: 2, nama: 'Nasi Bebek Bakar', harga: 27000, qty: 1 }] },
      { kode: 'TRX-DEMO-005', pelanggan: 'ShopeeFood Order', platform: 'shopeefood', metode: 'transfer', total: 33000, bayar: 33000, kembalian: 0, jamLalu: 1,
        items: [{ mid: 3, nama: 'Nasi Bebek Crispy', harga: 28000, qty: 1 }, { mid: 5, nama: 'Es Teh Manis', harga: 5000, qty: 1 }] },
    ];

    for (const trx of dummyTrx) {
      const trxTime = formatWIB(new Date(nowWIB().getTime() - trx.jamLalu * 60 * 60 * 1000));
      const result = await dbRun(pool,
        `INSERT INTO transaksi (kode_transaksi, nama_pelanggan, platform, metode_pembayaran, total, bayar, kembalian, status, kasir_id, kasir_nama, created_at)
         VALUES (?,?,?,?,?,?,?,'selesai',1,'Mbak Tia (Admin)',?) RETURNING id`,
        [trx.kode, trx.pelanggan, trx.platform, trx.metode, trx.total, trx.bayar, trx.kembalian, trxTime]
      );
      const trxId = result.rows[0].id;

      for (const item of trx.items) {
        await dbRun(pool,
          'INSERT INTO transaksi_detail (transaksi_id, menu_id, menu_nama, harga, jumlah, subtotal) VALUES (?,?,?,?,?,?)',
          [trxId, item.mid, item.nama, item.harga, item.qty, item.harga * item.qty]
        );
        // Hitung stok baru di JS (sama seperti logika di routes/transaksi.js)
        const menuRow = await dbGet(pool, 'SELECT stok FROM menu WHERE id = ?', [item.mid]);
        const newStok = Math.max(0, menuRow.stok - item.qty);
        await dbRun(pool,
          'UPDATE menu SET stok = ?, status = ?, updated_at = ? WHERE id = ?',
          [newStok, newStok <= 0 ? 'habis' : 'tersedia', trxTime, item.mid]
        );
      }
    }

    console.log('✅ Database seeded successfully!');
  }

  return pool;
}

module.exports = { initDatabase, dbRun, dbGet, dbAll, nowWIBString, nowWIB, formatWIB };
