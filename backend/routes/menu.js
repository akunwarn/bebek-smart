const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { nowWIBString } = require('../database');

module.exports = ({ db, dbRun, dbGet, dbAll }) => {
  router.get('/', authenticate, asyncHandler(async (req, res) => {
    const menu = await dbAll(db, 'SELECT * FROM menu ORDER BY kategori, nama');
    res.json(menu);
  }));

  router.get('/:id', authenticate, asyncHandler(async (req, res) => {
    const item = await dbGet(db, 'SELECT * FROM menu WHERE id = ?', [req.params.id]);
    if (!item) return res.status(404).json({ message: 'Menu tidak ditemukan' });
    res.json(item);
  }));

  router.post('/', authenticate, asyncHandler(async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Akses ditolak' });
    const { nama, harga, stok, kategori, status } = req.body;
    if (!nama || !harga || !kategori) return res.status(400).json({ message: 'Nama, harga, dan kategori wajib diisi' });

    const ts = nowWIBString();
    const result = await dbRun(db,
      'INSERT INTO menu (nama, harga, stok, kategori, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id',
      [nama, harga, stok || 0, kategori, status || 'tersedia', ts, ts]
    );
    const newItem = await dbGet(db, 'SELECT * FROM menu WHERE id = ?', [result.rows[0].id]);
    res.status(201).json(newItem);
  }));

  router.put('/:id', authenticate, asyncHandler(async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Akses ditolak' });
    const item = await dbGet(db, 'SELECT * FROM menu WHERE id = ?', [req.params.id]);
    if (!item) return res.status(404).json({ message: 'Menu tidak ditemukan' });

    const { nama, harga, stok, kategori, status } = req.body;
    const newStok = stok !== undefined ? stok : item.stok;
    const newStatus = newStok <= 0 ? 'habis' : (status || item.status);

    await dbRun(db,
      'UPDATE menu SET nama=?, harga=?, stok=?, kategori=?, status=?, updated_at=? WHERE id=?',
      [nama || item.nama, harga || item.harga, newStok, kategori || item.kategori, newStatus, nowWIBString(), req.params.id]
    );
    const updated = await dbGet(db, 'SELECT * FROM menu WHERE id = ?', [req.params.id]);
    res.json(updated);
  }));

  router.delete('/:id', authenticate, asyncHandler(async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Akses ditolak' });
    const item = await dbGet(db, 'SELECT * FROM menu WHERE id = ?', [req.params.id]);
    if (!item) return res.status(404).json({ message: 'Menu tidak ditemukan' });
    await dbRun(db, 'DELETE FROM menu WHERE id = ?', [req.params.id]);
    res.json({ message: 'Menu berhasil dihapus' });
  }));

  return router;
};
