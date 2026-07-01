const express = require('express');
const { getDb } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, requireRole('super_admin'), async (req, res) => {
  try {
    const db = await getDb();
    const orgs = await db.all('SELECT * FROM organizations ORDER BY created_at DESC');
    res.json(orgs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch organizations' });
  }
});

router.get('/list', async (req, res) => {
  try {
    const db = await getDb();
    const orgs = await db.all('SELECT id, name FROM organizations ORDER BY name');
    res.json(orgs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch organizations' });
  }
});

router.post('/', authenticateToken, requireRole('super_admin'), async (req, res) => {
  const { name } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Organization name is required' });
  }

  try {
    const db = await getDb();
    await db.run('INSERT INTO organizations (name) VALUES (?)', [name.trim()]);
    res.status(201).json({ message: 'Organization created' });
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'Organization name already exists' });
    }
    res.status(500).json({ error: 'Failed to create organization' });
  }
});

module.exports = router;
