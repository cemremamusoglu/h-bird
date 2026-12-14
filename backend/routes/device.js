import express from 'express';
import { db } from '../database/db.js';
import { logAudit } from '../services/auditService.js';

const router = express.Router();

// Get device status
router.get('/status', (req, res) => {
  try {
    const { serial = 'HBP-2026-TR' } = req.query;
    const device = db.prepare(`SELECT * FROM devices WHERE device_serial = ?`).get(serial);
    if (!device) {
      return res.status(404).json({ success: false, message: 'Cihaz bulunamadı.' });
    }
    res.json({ success: true, device });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update device connection status or battery level
router.post('/status', (req, res) => {
  try {
    const { serial = 'HBP-2026-TR', connection_status, battery_level } = req.body;
    const updates = [];
    const params = [];

    if (connection_status !== undefined) {
      updates.push('connection_status = ?');
      params.push(connection_status);
    }
    if (battery_level !== undefined) {
      updates.push('battery_level = ?');
      params.push(battery_level);
    }

    if (updates.length > 0) {
      params.push(serial);
      db.prepare(`UPDATE devices SET ${updates.join(', ')}, last_sync = datetime('now', 'localtime') WHERE device_serial = ?`).run(...params);
    }

    const device = db.prepare(`SELECT * FROM devices WHERE device_serial = ?`).get(serial);
    logAudit(1, 'DEVICE_STATUS_UPDATE', `Cihaz durumu güncellendi: ${connection_status || ''}, Pil: ${battery_level || ''}`);
    res.json({ success: true, device });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
