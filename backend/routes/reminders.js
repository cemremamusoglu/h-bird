import express from 'express';
import { db } from '../database/db.js';

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const { patientId = 1 } = req.query;
    const reminders = db.prepare(`SELECT * FROM reminders WHERE patient_id = ? ORDER BY time ASC`).all(patientId);
    res.json({ success: true, reminders });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/', (req, res) => {
  try {
    const { patient_id = 1, time, label, is_active = 1, days_of_week = '1,2,3,4,5,6,7' } = req.body;
    const result = db.prepare(`
      INSERT INTO reminders (patient_id, time, label, is_active, days_of_week)
      VALUES (?, ?, ?, ?, ?)
    `).run(patient_id, time, label, is_active, days_of_week);
    res.status(201).json({ success: true, reminderId: result.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { is_active, time, label } = req.body;
    const updates = [];
    const params = [];

    if (is_active !== undefined) { updates.push('is_active = ?'); params.push(is_active); }
    if (time !== undefined) { updates.push('time = ?'); params.push(time); }
    if (label !== undefined) { updates.push('label = ?'); params.push(label); }

    if (updates.length > 0) {
      params.push(id);
      db.prepare(`UPDATE reminders SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
