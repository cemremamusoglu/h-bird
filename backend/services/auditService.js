import { db } from '../database/db.js';

export function logAudit(userId, action, details, ip = '127.0.0.1') {
  try {
    const stmt = db.prepare(`
      INSERT INTO audit_logs (user_id, action, details, ip_address)
      VALUES (?, ?, ?, ?)
    `);
    stmt.run(userId, action, details, ip);
  } catch (err) {
    console.error('[AuditService] Failed to record audit log:', err.message);
  }
}
