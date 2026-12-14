import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeDatabase } from './database/db.js';
import { seedDatabase } from './database/seed.js';

import authRoutes from './routes/auth.js';
import measurementsRoutes from './routes/measurements.js';
import deviceRoutes from './routes/device.js';
import permissionsRoutes from './routes/permissions.js';
import rulesRoutes from './routes/rules.js';
import notificationsRoutes from './routes/notifications.js';
import remindersRoutes from './routes/reminders.js';
import demoRoutes from './routes/demo.js';
import docsRoutes from './routes/docs.js';
import { authorize } from './services/authorization.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIST = path.join(__dirname, '..', 'frontend', 'dist');

const app = express();
const PORT = Number(process.env.PORT ?? 5000);
const HOST = '127.0.0.1';
const allowedOrigins = new Set([`http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`, 'http://localhost:3000', 'http://127.0.0.1:3000']);

// This educational demo has no authenticated sessions. Keep it on localhost.
app.use(cors({ origin(origin, callback) {
  if (!origin || allowedOrigins.has(origin)) return callback(null, true);
  return callback(null, false);
} }));
app.use((req, res, next) => {
  const origin = req.get('origin');
  if (origin && !allowedOrigins.has(origin)) {
    return res.status(403).json({ success: false, error: 'Kaynak izinli değil.' });
  }
  next();
});
app.use(express.json({ limit: '64kb' }));

// Initialize and seed database
try {
  initializeDatabase();
  seedDatabase();
} catch (err) {
  console.error('[Backend] DB init error:', err);
}

// API Routes
app.use('/api/auth', authRoutes);
app.get('/api/health', (req, res) => {
  res.json({ status: 'online', system: 'H-bird Health Platform API', version: '1.0.4-edu', timestamp: new Date().toISOString() });
});
app.use('/api', authorize);
app.use('/api/measurements', measurementsRoutes);
app.use('/api/device', deviceRoutes);
app.use('/api/permissions', permissionsRoutes);
app.use('/api/rules', rulesRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/reminders', remindersRoutes);
app.use('/api/demo', demoRoutes);
app.use('/api/docs', docsRoutes);

// Serve built frontend from /frontend/dist — single port, no Vite needed
app.use(express.static(FRONTEND_DIST));

// SPA fallback: any non-API route serves index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
});

const server = app.listen(PORT, HOST, () => {
  console.log(`===================================================`);
  console.log(` H-bird Portable Health Monitoring Platform`);
  console.log(` http://${HOST}:${server.address().port}`);
  console.log(` SQLite Database: Active & Seeded`);
  console.log(`===================================================`);
});
