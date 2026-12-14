import express from 'express';
import { db } from '../database/db.js';
import { evaluateMeasurementRules } from '../services/ruleEngine.js';
import { logAudit } from '../services/auditService.js';

const router = express.Router();

// Get measurements with role permission checks and time filters
router.get('/', (req, res) => {
  try {
    const { patientId = 1, requesterUserId, range = 'all', metric } = req.query;

    // Check permission if requester is specified and not the patient himself
    const owner = db.prepare('SELECT user_id FROM patients WHERE id = ?').get(patientId);
    if (requesterUserId && String(requesterUserId) !== String(owner?.user_id)) {
      const perm = db.prepare(`
        SELECT status, role FROM access_permissions
        WHERE patient_id = ? AND grantee_user_id = ?
      `).get(patientId, requesterUserId);

      if (!perm || perm.status !== 'granted') {
        return res.status(403).json({
          success: false,
          error: 'Erişim reddedildi. Hasta paylaşım yetkisini kaldırmıştır veya henüz yetki verilmemiştir.',
          accessRevoked: true
        });
      }
    }

    let query = `
      SELECT id, patient_id, device_id, heart_rate, spo2, temperature, systolic_bp, diastolic_bp,
             source_type, simulation_mode, is_valid, note, measured_at
      FROM measurements
      WHERE patient_id = ?
    `;
    const params = [patientId];

    if (range === 'day') {
      query += ` AND measured_at >= datetime('now', '-1 day', 'localtime')`;
    } else if (range === 'week') {
      query += ` AND measured_at >= datetime('now', '-7 days', 'localtime')`;
    } else if (range === 'month') {
      query += ` AND measured_at >= datetime('now', '-30 days', 'localtime')`;
    }

    query += ` ORDER BY measured_at DESC`;

    const measurements = db.prepare(query).all(...params);

    logAudit(requesterUserId || 1, 'VIEW_MEASUREMENTS', `Ölçümler listelendi. Aralık: ${range}, Adet: ${measurements.length}`);
    res.json({ success: true, measurements });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get latest measurement for dashboard metric cards
router.get('/latest', (req, res) => {
  try {
    const { patientId = 1 } = req.query;
    const latest = db.prepare(`
      SELECT * FROM measurements
      WHERE patient_id = ?
      ORDER BY measured_at DESC
      LIMIT 1
    `).get(patientId);

    // Also get latest manual blood pressure if any
    const latestBP = db.prepare(`
      SELECT systolic_bp, diastolic_bp, measured_at FROM measurements
      WHERE patient_id = ? AND systolic_bp IS NOT NULL
      ORDER BY measured_at DESC
      LIMIT 1
    `).get(patientId);

    res.json({
      success: true,
      latest: latest || null,
      latestBloodPressure: latestBP || null
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Post a new measurement (from 3D virtual device or manual entry)
router.post('/', (req, res) => {
  try {
    const {
      patient_id = 1,
      device_id = 1,
      heart_rate = null,
      spo2 = null,
      temperature = null,
      systolic_bp = null,
      diastolic_bp = null,
      source_type = 'hbird_pocket',
      simulation_mode = 'normal',
      is_valid = 1,
      note = ''
    } = req.body;

    const stmt = db.prepare(`
      INSERT INTO measurements (
        patient_id, device_id, heart_rate, spo2, temperature, systolic_bp, diastolic_bp,
        source_type, simulation_mode, is_valid, note, measured_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', 'localtime'))
    `);

    const result = stmt.run(
      patient_id,
      device_id,
      heart_rate,
      spo2,
      temperature,
      systolic_bp,
      diastolic_bp,
      source_type,
      simulation_mode,
      is_valid,
      note
    );

    const insertedId = result.lastInsertRowid;
    const created = db.prepare(`SELECT * FROM measurements WHERE id = ?`).get(insertedId);

    // Update device last_sync and battery if measurement came from pocket device
    if (source_type === 'hbird_pocket') {
      db.prepare(`
        UPDATE devices
        SET last_sync = datetime('now', 'localtime'),
            battery_level = CASE WHEN battery_level > 5 THEN battery_level - 1 ELSE battery_level END
        WHERE id = ?
      `).run(device_id);
    }

    // Evaluate doctor-defined monitoring rules
    const alerts = evaluateMeasurementRules(created);

    logAudit(patient_id, 'NEW_MEASUREMENT', `Yeni ölçüm kaydedildi. HR: ${heart_rate}, SpO2: ${spo2}, Temp: ${temperature}`);

    res.status(201).json({
      success: true,
      measurement: created,
      triggeredAlerts: alerts
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
