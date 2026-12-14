import express from 'express';
import { db } from '../database/db.js';
import { seedDatabase } from '../database/seed.js';
import { logAudit } from '../services/auditService.js';

const router = express.Router();

// Reset the entire database to the clean initial demo state
router.post('/reset', (req, res) => {
  try {
    console.log('[Demo] Resetting database to original demo state...');
    db.exec(`
      DELETE FROM notifications;
      DELETE FROM measurements;
      DELETE FROM monitoring_rules;
      DELETE FROM access_permissions;
      DELETE FROM devices;
      DELETE FROM patients;
      DELETE FROM users;
      DELETE FROM reminders;
      DELETE FROM audit_logs;
      DELETE FROM requirements;
      DELETE FROM test_cases;
    `);

    seedDatabase();
    logAudit(1, 'RESET_DEMO', 'Demoyu sıfırla komutu çalıştırıldı. Veri tabanı başlangıç haline getirildi.');

    res.json({
      success: true,
      message: 'Demo verileri ve izinler başarıyla başlangıç durumuna sıfırlandı.'
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Verification audit trail summary
router.get('/audit', (req, res) => {
  try {
    const logs = db.prepare(`SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 50`).all();
    res.json({ success: true, logs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
