const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { nowWIB, nowWIBString } = require('../database');

// Tanggal hari ini WIB format YYYY-MM-DD
function todayWIB() {
  return nowWIB().toISOString().split('T')[0];
}

module.exports = ({ db, dbRun, dbGet, dbAll }) => {
  router.get('/', authenticate, asyncHandler(async (req, res) => {
    const { tanggal, platform, limit = 50 } = req.query;
    let sql = 'SELECT * FROM transaksi WHERE 1=1';
    const params = [];
    // created_at disimpan sebagai string WIB, pakai LIKE untuk filter tanggal
    if (tanggal) { sql += ' AND created_at LIKE ?'; params.push(tanggal + '%'); }
    if (platform && platform !== 'all') { sql += ' AND platform = ?'; params.push(platform); }
    sql += ' ORDER BY created_at DESC LIMIT ?';
    params.push(parseInt(limit));

    const trx = await dbAll(db, sql, params);
    const result = [];
    for (const t of trx) {
      const items = await dbAll(db, 'SELECT * FROM transaksi_detail WHERE transaksi_id = ?', [t.id]);
      result.push({ ...t, items });
    }
    res.json(result);
  }));

  router.get('/today', authenticate, asyncHandler(async (req, res) => {
    const today = todayWIB();
    const trx = await dbAll(db, "SELECT * FROM transaksi WHERE created_at LIKE ? ORDER BY created_at DESC", [today + '%']);
    const result = [];
    for (const t of trx) {
      const items = await dbAll(db, 'SELECT * FROM transaksi_detail WHERE transaksi_id = ?', [t.id]);
      result.push({ ...t, items });
    }
    res.json(result);
  }));

  router.get('/:id', authenticate, asyncHandler(async (req, res) => {
    const trx = await dbGet(db, 'SELECT * FROM transaksi WHERE id = ?', [req.params.id]);
    if (!trx) return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
    const items = await dbAll(db, 'SELECT * FROM transaksi_detail WHERE transaksi_id = ?', [req.params.id]);
    res.json({ ...trx, items });
  }));

  router.post('/', authenticate, asyncHandler(async (req, res) => {
    const { nama_pelanggan, platform, metode_pembayaran, items, bayar } = req.body;
    if (!items || items.length === 0) return res.status(400).json({ message: 'Keranjang belanja kosong' });

    let total = 0;
    const processedItems = [];

    for (const item of items) {
      const menu = await dbGet(db, 'SELECT * FROM menu WHERE id = ?', [item.menu_id]);
      if (!menu) return res.status(400).json({ message: `Menu tidak ditemukan` });
      if (menu.stok < item.jumlah) return res.status(400).json({ message: `Stok ${menu.nama} tidak mencukupi. Stok tersisa: ${menu.stok}` });
      const subtotal = menu.harga * item.jumlah;
      total += subtotal;
      processedItems.push({ menu, jumlah: item.jumlah, subtotal });
    }

    // Simpan waktu WIB langsung ke database
    const createdAtWIB = nowWIBString();
    const wibDate = createdAtWIB.split(' ')[0]; // YYYY-MM-DD
    const kode = `TRX-${wibDate.replace(/-/g, '')}-${String(Date.now()).slice(-6)}`;
    const kembalian = metode_pembayaran === 'tunai' ? (bayar - total) : 0;

    const result = await dbRun(db,
      `INSERT INTO transaksi (kode_transaksi, nama_pelanggan, platform, metode_pembayaran, total, bayar, kembalian, status, kasir_id, kasir_nama, created_at)
       VALUES (?,?,?,?,?,?,?,'selesai',?,?,?) RETURNING id`,
      [kode, nama_pelanggan || 'Pelanggan Umum', platform || 'offline', metode_pembayaran, total, bayar || total, kembalian, req.user.id, req.user.name, createdAtWIB]
    );
    const trxId = result.rows[0].id;

    for (const { menu, jumlah, subtotal } of processedItems) {
      await dbRun(db,
        'INSERT INTO transaksi_detail (transaksi_id, menu_id, menu_nama, harga, jumlah, subtotal) VALUES (?,?,?,?,?,?)',
        [trxId, menu.id, menu.nama, menu.harga, jumlah, subtotal]
      );
      const newStok = menu.stok - jumlah;
      await dbRun(db, 'UPDATE menu SET stok = ?, status = ?, updated_at = ? WHERE id = ?',
        [newStok, newStok <= 0 ? 'habis' : 'tersedia', createdAtWIB, menu.id]
      );
    }

    const saved = await dbGet(db, 'SELECT * FROM transaksi WHERE id = ?', [trxId]);
    const details = await dbAll(db, 'SELECT * FROM transaksi_detail WHERE transaksi_id = ?', [trxId]);
    res.status(201).json({ ...saved, items: details });
  }));

  return router;
};
