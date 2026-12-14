import { db } from '../database/db.js';
import { logAudit } from './auditService.js';

export function evaluateMeasurementRules(measurement) {
  try {
    const rules = db.prepare(`
      SELECT * FROM monitoring_rules
      WHERE patient_id = ? AND is_active = 1
    `).all(measurement.patient_id);

    const triggeredAlerts = [];

    for (const rule of rules) {
      let val = null;
      if (rule.metric === 'heart_rate') val = measurement.heart_rate;
      else if (rule.metric === 'spo2') val = measurement.spo2;
      else if (rule.metric === 'temperature') val = measurement.temperature;

      if (val === null || val === undefined) continue;

      let violated = false;
      let reason = '';

      if (rule.min_threshold !== null && val < rule.min_threshold) {
        violated = true;
        reason = `${rule.metric.toUpperCase()} değeri alt sınırın altında: ${val} (Min: ${rule.min_threshold})`;
      } else if (rule.max_threshold !== null && val > rule.max_threshold) {
        violated = true;
        reason = `${rule.metric.toUpperCase()} değeri üst sınırın üzerinde: ${val} (Max: ${rule.max_threshold})`;
      }

      if (violated) {
        const title = rule.severity === 'critical' ? '🚨 Kritik Sağlık Uyarısı' : '⚠️ Dikkat Gerektiren Değer';
        const msg = `${rule.alert_message || reason} Ölçülen Değer: ${val}`;

        // Check valid measurement ID
        let validMeasurementId = null;
        if (measurement.id) {
          const mExists = db.prepare('SELECT id FROM measurements WHERE id = ?').get(measurement.id);
          if (mExists) validMeasurementId = measurement.id;
        }

        const patientUser = db.prepare('SELECT user_id FROM patients WHERE id = ?').get(measurement.patient_id);
        const patientUserId = patientUser ? patientUser.user_id : measurement.patient_id;

        // Notify patient
        const insertNotif = db.prepare(`
          INSERT INTO notifications (user_id, patient_id, measurement_id, title, message, severity)
          VALUES (?, ?, ?, ?, ?, ?)
        `);
        insertNotif.run(patientUserId, measurement.patient_id, validMeasurementId, title, msg, rule.severity);

        // Notify authorized doctor
        insertNotif.run(rule.doctor_id, measurement.patient_id, validMeasurementId, `[Hasta Uyarısı] ${title}`, msg, rule.severity);

        // Notify family member if permission is granted
        const familyPerm = db.prepare(`
          SELECT grantee_user_id FROM access_permissions
          WHERE patient_id = ? AND role = 'family' AND status = 'granted'
        `).get(measurement.patient_id);

        if (familyPerm) {
          insertNotif.run(familyPerm.grantee_user_id, measurement.patient_id, validMeasurementId, `[Aile Bildirimi] ${title}`, `Yakınınızın ölçümünde dikkat gerektiren değer: ${msg}`, rule.severity);
        }

        triggeredAlerts.push({ ruleId: rule.id, metric: rule.metric, severity: rule.severity, message: msg });
      }
    }

    if (triggeredAlerts.length > 0) {
      logAudit(measurement.patient_id, 'RULES_TRIGGERED', JSON.stringify(triggeredAlerts));
    }

    return triggeredAlerts;
  } catch (err) {
    console.error('[RuleEngine] Evaluation error:', err.message);
    return [];
  }
}
