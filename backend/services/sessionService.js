import { randomBytes } from 'node:crypto';
import { db } from '../database/db.js';

const sessions = new Map();
const lifetime = 8 * 60 * 60 * 1000;

export function startSession(res, userId) {
  const token = randomBytes(32).toString('hex');
  sessions.set(token, { userId, expires: Date.now() + lifetime });
  res.cookie('hbird_session', token, { httpOnly: true, sameSite: 'strict', path: '/', maxAge: lifetime });
}

export function sessionToken(req) {
  return (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith('hbird_session='))?.slice('hbird_session='.length);
}

export function endSession(req, res) {
  sessions.delete(sessionToken(req));
  res.clearCookie('hbird_session', { httpOnly: true, sameSite: 'strict', path: '/' });
}

export function requireSession(req, res, next) {
  const token = sessionToken(req);
  const session = sessions.get(token);
  if (!session || session.expires <= Date.now()) {
    if (token) sessions.delete(token);
    return res.status(401).json({ success: false, error: 'Lütfen giriş yapın.' });
  }
  const user = db.prepare('SELECT id, username, name, role, email, phone FROM users WHERE id = ?').get(session.userId);
  if (!user) return res.status(401).json({ success: false, error: 'Oturum geçersiz.' });
  req.user = user;
  next();
}

export function canAccessPatient(user, patientId) {
  const patient = db.prepare('SELECT user_id FROM patients WHERE id = ?').get(patientId);
  if (!patient) return false;
  if (patient.user_id === user.id) return true;
  return !!db.prepare("SELECT id FROM access_permissions WHERE patient_id = ? AND grantee_user_id = ? AND role = ? AND status = 'granted'").get(patientId, user.id, user.role);
}
