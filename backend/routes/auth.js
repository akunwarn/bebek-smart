const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');

const JWT_SECRET = process.env.JWT_SECRET || 'bebeksmart_secret_2024';

module.exports = ({ db, dbGet }) => {
  router.post('/login', asyncHandler(async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ message: 'Username dan password wajib diisi' });

    const user = await dbGet(db, 'SELECT * FROM users WHERE username = ?', [username]);
    if (!user) return res.status(401).json({ message: 'Username atau password salah' });

    const valid = bcrypt.compareSync(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Username atau password salah' });

    const token = jwt.sign(
      { id: user.id, username: user.username, name: user.name, role: user.role },
      JWT_SECRET,
      { expiresIn: '8h' }
    );
    res.json({ token, user: { id: user.id, username: user.username, name: user.name, role: user.role } });
  }));

  router.get('/me', asyncHandler(async (req, res) => {
    const auth = req.headers.authorization;
    if (!auth) return res.status(401).json({ message: 'Unauthorized' });
    try {
      const token = auth.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await dbGet(db, 'SELECT id, username, name, role FROM users WHERE id = ?', [decoded.id]);
      res.json({ user });
    } catch {
      res.status(401).json({ message: 'Token tidak valid' });
    }
  }));

  return router;
};
