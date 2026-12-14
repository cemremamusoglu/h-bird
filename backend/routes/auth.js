import express from 'express';
import { db } from '../database/db.js';
import { logAudit } from '../services/auditService.js';
import { hashPassword, verifyPassword } from '../services/passwordService.js';
import { startSession, endSession, requireSession } from '../services/sessionService.js';

const router = express.Router();

// List demo users for quick role switching in the demo UI
router.get('/users', requireSession, (req, res) => {
  try {
    const users = db.prepare(`
      SELECT id, username, name, role, email, phone, created_at FROM users
    `).all();
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Login or switch active user
router.post('/login', (req, res) => {
  try {
    const { username, password } = req.body;
    if (typeof username !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ success: false, message: 'Kullanıcı adı ve şifre gereklidir.' });
    }
    const user = db.prepare(`
      SELECT id, username, name, role, email, phone, password_hash FROM users WHERE username = ?
    `).get(username);

    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ success: false, message: 'Kullanıcı adı veya şifre hatalı.' });
    }
    if (!user.password_hash.startsWith('scrypt:')) {
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(password), user.id);
    }
    delete user.password_hash;
    endSession(req, res);
    startSession(res, user.id);

    logAudit(user.id, 'LOGIN', `Kullanıcı giriş yaptı: ${user.name} (${user.role})`);
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/me', requireSession, (req, res) => res.json({ success: true, user: req.user }));
router.post('/logout', requireSession, (req, res) => {
  endSession(req, res);
  res.json({ success: true });
});

export default router;
