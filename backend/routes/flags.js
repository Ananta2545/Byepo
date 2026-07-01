const express = require('express');
const { getDb } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const db = await getDb();
    const flags = await db.all('SELECT * FROM feature_flags WHERE org_id = ? ORDER BY created_at DESC', [req.user.org_id]);
    res.json(flags);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch flags' });
  }
});

router.post('/', authenticateToken, requireRole('admin'), async (req, res) => {
  const { flag_key, enabled } = req.body;

  if (!flag_key || !flag_key.trim()) {
    return res.status(400).json({ error: 'Flag key is required' });
  }

  try {
    const db = await getDb();
    const enabledVal = enabled ? 1 : 0;
    await db.run('INSERT INTO feature_flags (org_id, flag_key, enabled) VALUES (?, ?, ?)',
      [req.user.org_id, flag_key.trim(), enabledVal]);
    res.status(201).json({ message: 'Flag created' });
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'Flag key already exists for this organization' });
    }
    res.status(500).json({ error: 'Failed to create flag' });
  }
});

router.put('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  const { enabled } = req.body;

  try {
    const db = await getDb();
    const flag = await db.get('SELECT id FROM feature_flags WHERE id = ? AND org_id = ?',
      [req.params.id, req.user.org_id]);

    if (!flag) {
      return res.status(404).json({ error: 'Flag not found' });
    }

    await db.run('UPDATE feature_flags SET enabled = ?, updated_at = datetime(\'now\') WHERE id = ? AND org_id = ?',
      [enabled ? 1 : 0, req.params.id, req.user.org_id]);
    res.json({ message: 'Flag updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update flag' });
  }
});

router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const db = await getDb();
    const flag = await db.get('SELECT id FROM feature_flags WHERE id = ? AND org_id = ?',
      [req.params.id, req.user.org_id]);

    if (!flag) {
      return res.status(404).json({ error: 'Flag not found' });
    }

    await db.run('DELETE FROM feature_flags WHERE id = ? AND org_id = ?',
      [req.params.id, req.user.org_id]);
    res.json({ message: 'Flag deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete flag' });
  }
});

router.post('/check', async (req, res) => {
  const { org_name, flag_key } = req.body;

  if (!org_name || !flag_key) {
    return res.status(400).json({ error: 'Organization name and flag key are required' });
  }

  try {
    const db = await getDb();
    const result = await db.get(`
      SELECT f.enabled FROM feature_flags f
      JOIN organizations o ON o.id = f.org_id
      WHERE o.name = ? AND f.flag_key = ?
    `, [org_name.trim(), flag_key.trim()]);

    if (!result) {
      return res.json({ found: false, enabled: false, message: 'Feature flag not found' });
    }

    const enabled = result.enabled === 1;
    res.json({ found: true, enabled });
  } catch (err) {
    res.status(500).json({ error: 'Failed to check flag' });
  }
});

module.exports = router;
