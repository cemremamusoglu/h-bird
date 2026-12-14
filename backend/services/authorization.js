import { db } from '../database/db.js';
import { canAccessPatient, requireSession } from './sessionService.js';

const deny = res => res.status(403).json({ success: false, error: 'Bu işlem için yetkiniz yok.' });
export function authorize(req, res, next) {
  return requireSession(req, res, () => {
    const root = req.path.split('/')[1];
    const write = !['GET', 'HEAD'].includes(req.method);
    const role = req.user.role;
    if (root === 'docs') return next();
    if (root === 'demo') {
      // Reset recreated users with new IDs and invalidated their sessions; disable it until redesigned.
      if (req.path === '/demo/reset') return deny(res);
      return role === 'patient' ? next() : deny(res);
    }
    if (root === 'notifications') {
      if (role !== 'patient' && !canAccessPatient(req.user, 1)) return deny(res);
      req.query.userId = String(req.user.id);
      if (req.body) req.body.userId = req.user.id;
      if (req.path.match(/^\/notifications\/\d+\/read$/)) {
        const id = Number(req.path.split('/')[2]);
        if (!db.prepare('SELECT id FROM notifications WHERE id = ? AND user_id = ?').get(id, req.user.id)) return deny(res);
      }
      return next();
    }
    if (!['measurements', 'permissions', 'rules', 'device', 'reminders'].includes(root)) return deny(res);
    const patientId = Number(req.query.patientId ?? req.body?.patient_id ?? req.body?.patientId ?? 1);
    if (!Number.isSafeInteger(patientId) || patientId < 1) return deny(res);
    for (const supplied of [req.query.patientId, req.body?.patient_id, req.body?.patientId]) {
      if (supplied !== undefined && Number(supplied) !== patientId) return deny(res);
    }
    if (root === 'permissions' && !write && role !== 'patient') {
      // A grantee may inspect their own permission, including its revoked state.
      req.query.patientId = String(patientId);
      return next();
    }
    if (!canAccessPatient(req.user, patientId)) return deny(res);
    if (root === 'permissions' && write && role !== 'patient') return deny(res);
    if (root === 'measurements') {
      if (write && role !== 'patient') return deny(res);
      req.query.requesterUserId = String(req.user.id);
    }
    if (root === 'device') {
      const serial = req.query.serial ?? req.body?.serial ?? 'HBP-2026-TR';
      const device = db.prepare('SELECT patient_id FROM devices WHERE device_serial = ?').get(serial);
      if (!device || !canAccessPatient(req.user, device.patient_id) || (write && role !== 'patient')) return deny(res);
    }
    if (root === 'reminders') {
      if (role !== 'patient') return deny(res);
      const id = req.path.match(/^\/reminders\/(\d+)$/)?.[1];
      if (id && !db.prepare('SELECT id FROM reminders WHERE id = ? AND patient_id = ?').get(id, patientId)) return deny(res);
    }
    if (root === 'rules' && write) {
      if (role !== 'doctor') return deny(res);
      const id = req.path.match(/^\/rules\/(\d+)$/)?.[1];
      if (id && !db.prepare('SELECT id FROM monitoring_rules WHERE id = ? AND doctor_id = ? AND patient_id = ?').get(id, req.user.id, patientId)) return deny(res);
      if (req.body) req.body.doctor_id = req.user.id;
    }
    next();
  });
}
