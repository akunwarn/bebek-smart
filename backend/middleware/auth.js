const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'bebeksmart_secret_2024';

function authenticate(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const token = auth.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: 'Token tidak valid atau sudah kedaluwarsa' });
  }
}

module.exports = { authenticate };
