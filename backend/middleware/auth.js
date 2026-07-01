const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'feature-flag-secret-key-2024';

const SUPER_ADMIN = {
  username: process.env.SUPER_ADMIN_USER || 'superadmin',
  password: process.env.SUPER_ADMIN_PASS || 'admin123'
};

function authenticateToken(req, res, next) {
  const header = req.headers['authorization'];
  const token = header && header.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

module.exports = { JWT_SECRET, SUPER_ADMIN, authenticateToken, requireRole };
