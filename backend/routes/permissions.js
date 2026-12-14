import express from 'express';
import { db } from '../database/db.js';
import { logAudit } from '../services/auditService.js';

const router = express.Router();

// Get permissions for a patient
router.get('/', (req, res) => {
  try {
    const { patientId = 1 } = req.query;
    let permissions = db.prepare(`
      SELECT ap.*, u.name as grantee_name, u.role as grantee_role, u.email as grantee_email
      FROM access_permissions ap
      JOIN users u ON ap.grantee_user_id = u.id
      WHERE ap.patient_id = ?
    `).all(patientId);
    if (req.user.role !== 'patient') permissions = permissions.filter(p => p.grantee_user_id === req.user.id);
    res.json({ success: true, permissions });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Toggle or update permission status ('granted' or 'revoked')
router.post('/toggle', (req, res) => {
  try {
    const { patientId = 1, granteeUserId, newStatus } = req.body;

    const stmt = db.prepare(`
      UPDATE access_permissions
      SET status = ?, updated_at = datetime('now', 'localtime')
      WHERE patient_id = ? AND grantee_user_id = ?
    `);
    const result = stmt.run(newStatus, patientId, granteeUserId);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, message: 'İzin kaydı bulunamadı.' });
    }

    const grantee = db.prepare('SELECT name, role FROM users WHERE id = ?').get(granteeUserId);
    logAudit(patientId, 'PERMISSION_CHANGE', `${grantee.name} (${grantee.role}) için erişim izni güncellendi: ${newStatus}`);

    // Create a notification for the patient and the grantee
    const notifMsg = newStatus === 'granted'
      ? `${grantee.name} için sağlık verisi görüntüleme izni aktifleştirildi.`
      : `${grantee.name} için sağlık verisi görüntüleme yetkisi kaldırıldı.`;

    db.prepare(`
      INSERT INTO notifications (user_id, patient_id, title, message, severity)
      VALUES (?, ?, ?, ?, ?)
    `).run(patientId, patientId, 'İzin Durumu Değişti', notifMsg, 'info');

    res.json({ success: true, message: notifMsg, newStatus });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
