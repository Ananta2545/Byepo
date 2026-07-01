const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb } = require('../db');
const { JWT_SECRET, SUPER_ADMIN } = require('../middleware/auth');

const router = express.Router();

router.post('/super-admin/login', (req, res) => {
  const { username, password } = req.body;

  if (username !== SUPER_ADMIN.username || password !== SUPER_ADMIN.password) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ role: 'super_admin', username }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ token });
});

router.post('/admin/signup', async (req, res) => {
  const { email, password, name, org_id } = req.body;

  if (!email || !password || !name || !org_id) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    const db = await getDb();

    const org = await db.get('SELECT id FROM organizations WHERE id = ?', [org_id]);
    if (!org) {
      return res.status(400).json({ error: 'Organization not found' });
    }

    const existing = await db.get('SELECT id FROM users WHERE email = ?', [email]);
    if (existing) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.run('INSERT INTO users (email, password, name, org_id, role) VALUES (?, ?, ?, ?, ?)',
      [email, hashedPassword, name, parseInt(org_id), 'admin']);

    res.status(201).json({ message: 'Admin account created successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create account' });
  }
});

router.post('/admin/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const db = await getDb();
    const user = await db.get('SELECT * FROM users WHERE email = ? AND role = ?', [email, 'admin']);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: 'admin', org_id: user.org_id },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    res.json({ token, org_id: user.org_id, name: user.name });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

module.exports = router;
