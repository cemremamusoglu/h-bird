import express from 'express';
import { db } from '../database/db.js';
import { logAudit } from '../services/auditService.js';

const router = express.Router();

// Get rules for patient or doctor
router.get('/', (req, res) => {
  try {
    const { patientId = 1 } = req.query;
    const rules = db.prepare(`
      SELECT r.*, u.name as doctor_name
      FROM monitoring_rules r
      JOIN users u ON r.doctor_id = u.id
      WHERE r.patient_id = ?
      ORDER BY r.created_at DESC
    `).all(patientId);
    res.json({ success: true, rules });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create new rule
router.post('/', (req, res) => {
  try {
    const {
      doctor_id = 2,
      patient_id = 1,
      metric,
      min_threshold = null,
      max_threshold = null,
      severity = 'warning',
      alert_message = ''
    } = req.body;

    const stmt = db.prepare(`
      INSERT INTO monitoring_rules (
        doctor_id, patient_id, metric, min_threshold, max_threshold, severity, alert_message
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(doctor_id, patient_id, metric, min_threshold, max_threshold, severity, alert_message);

    logAudit(doctor_id, 'CREATE_RULE', `Yeni izleme kuralı eklendi: ${metric} [${min_threshold} - ${max_threshold}]`);
    res.status(201).json({ success: true, ruleId: result.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update or toggle rule
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { is_active, min_threshold, max_threshold, severity, alert_message } = req.body;

    const updates = [];
    const params = [];

    if (is_active !== undefined) {
      updates.push('is_active = ?');
      params.push(is_active);
    }
    if (min_threshold !== undefined) {
      updates.push('min_threshold = ?');
      params.push(min_threshold);
    }
    if (max_threshold !== undefined) {
      updates.push('max_threshold = ?');
      params.push(max_threshold);
    }
    if (severity !== undefined) {
      updates.push('severity = ?');
      params.push(severity);
    }
    if (alert_message !== undefined) {
      updates.push('alert_message = ?');
      params.push(alert_message);
    }

    if (updates.length > 0) {
      params.push(id);
      db.prepare(`UPDATE monitoring_rules SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    }

    logAudit(2, 'UPDATE_RULE', `İzleme kuralı güncellendi: ID ${id}`);
    res.json({ success: true, message: 'Kural güncellendi.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Delete rule
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM monitoring_rules WHERE id = ?').run(id);
    logAudit(2, 'DELETE_RULE', `İzleme kuralı silindi: ID ${id}`);
    res.json({ success: true, message: 'Kural silindi.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
