const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { nowWIBString } = require('../database');

module.exports = ({ db, dbRun, dbGet, dbAll }) => {
  router.get('/', authenticate, asyncHandler(async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Akses ditolak' });
    const users = await dbAll(db, 'SELECT id, username, name, role, created_at FROM users ORDER BY created_at');
    res.json(users);
  }));

  router.post('/', authenticate, asyncHandler(async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Akses ditolak' });
    const { username, password, name, role } = req.body;
    if (!username || !password || !name) return res.status(400).json({ message: 'Username, password, dan nama wajib diisi' });

    const existing = await dbGet(db, 'SELECT id FROM users WHERE username = ?', [username]);
    if (existing) return res.status(400).json({ message: 'Username sudah digunakan' });

    const hashed = bcrypt.hashSync(password, 10);
    const result = await dbRun(db,
      'INSERT INTO users (username, password, name, role, created_at) VALUES (?, ?, ?, ?, ?) RETURNING id',
      [username, hashed, name, role || 'kasir', nowWIBString()]
    );
    const newUser = await dbGet(db, 'SELECT id, username, name, role, created_at FROM users WHERE id = ?', [result.rows[0].id]);
    res.status(201).json(newUser);
  }));

  router.delete('/:id', authenticate, asyncHandler(async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Akses ditolak' });
    if (parseInt(req.params.id) === req.user.id) return res.status(400).json({ message: 'Tidak bisa menghapus akun sendiri' });

    const user = await dbGet(db, 'SELECT * FROM users WHERE id = ?', [req.params.id]);
    if (!user) return res.status(404).json({ message: 'User tidak ditemukan' });
    await dbRun(db, 'DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User berhasil dihapus' });
  }));

  return router;
};
