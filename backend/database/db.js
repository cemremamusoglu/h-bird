import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openEncryptedDatabase } from './encryption.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = process.env.HBIRD_DB_PATH || path.join(__dirname, 'hbird.encrypted.db');
const legacyPath = path.join(__dirname, 'hbird.db');
if (!process.env.HBIRD_DB_PATH && !fs.existsSync(dbPath) && fs.existsSync(legacyPath)) {
  throw new Error('Mevcut veri tabanı bulundu. Önce npm run db:migrate komutunu çalıştırın.');
}

export const db = openEncryptedDatabase(dbPath);

export function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL, -- 'patient', 'doctor', 'family'
      email TEXT,
      phone TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS patients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      birth_date TEXT,
      blood_type TEXT,
      emergency_contact_name TEXT,
      emergency_contact_phone TEXT,
      medical_notes TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS devices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      device_serial TEXT UNIQUE NOT NULL,
      model TEXT DEFAULT 'H-bird Pocket v1',
      patient_id INTEGER,
      battery_level INTEGER DEFAULT 87,
      firmware_version TEXT DEFAULT '1.0.4-edu',
      connection_status TEXT DEFAULT 'connected', -- 'connected', 'disconnected', 'error'
      last_sync TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id)
    );

    CREATE TABLE IF NOT EXISTS device_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      device_id INTEGER NOT NULL,
      session_start TEXT DEFAULT CURRENT_TIMESTAMP,
      session_end TEXT,
      simulation_mode TEXT DEFAULT 'normal',
      status TEXT DEFAULT 'active',
      FOREIGN KEY (device_id) REFERENCES devices(id)
    );

    CREATE TABLE IF NOT EXISTS measurements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      device_id INTEGER,
      heart_rate INTEGER, -- BPM
      spo2 REAL, -- %
      temperature REAL, -- °C
      systolic_bp INTEGER, -- mmHg (manual demo entry only)
      diastolic_bp INTEGER, -- mmHg (manual demo entry only)
      source_type TEXT DEFAULT 'hbird_pocket', -- 'hbird_pocket', 'manual_entry'
      simulation_mode TEXT DEFAULT 'normal', -- 'normal', 'attention', 'critical', 'sensor_error', 'manual'
      is_valid INTEGER DEFAULT 1,
      note TEXT,
      measured_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id),
      FOREIGN KEY (device_id) REFERENCES devices(id)
    );

    CREATE TABLE IF NOT EXISTS access_permissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      grantee_user_id INTEGER NOT NULL,
      role TEXT NOT NULL, -- 'doctor', 'family'
      status TEXT NOT NULL DEFAULT 'granted', -- 'granted', 'revoked', 'pending'
      permission_level TEXT DEFAULT 'view_all',
      granted_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id),
      FOREIGN KEY (grantee_user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS monitoring_rules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      doctor_id INTEGER NOT NULL,
      patient_id INTEGER NOT NULL,
      metric TEXT NOT NULL, -- 'heart_rate', 'spo2', 'temperature'
      min_threshold REAL,
      max_threshold REAL,
      severity TEXT DEFAULT 'warning', -- 'warning', 'critical', 'info'
      alert_message TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (doctor_id) REFERENCES users(id),
      FOREIGN KEY (patient_id) REFERENCES patients(id)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      patient_id INTEGER,
      measurement_id INTEGER,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      severity TEXT DEFAULT 'info', -- 'info', 'warning', 'critical'
      is_read INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (patient_id) REFERENCES patients(id),
      FOREIGN KEY (measurement_id) REFERENCES measurements(id)
    );

    CREATE TABLE IF NOT EXISTS reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      time TEXT NOT NULL,
      label TEXT NOT NULL,
      is_active INTEGER DEFAULT 1,
      days_of_week TEXT DEFAULT '1,2,3,4,5,6,7',
      FOREIGN KEY (patient_id) REFERENCES patients(id)
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      action TEXT NOT NULL,
      details TEXT,
      ip_address TEXT DEFAULT '127.0.0.1',
      timestamp TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS requirements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      req_id TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      iec62304_class TEXT DEFAULT 'Class B',
      status TEXT DEFAULT 'Implemented'
    );

    CREATE TABLE IF NOT EXISTS test_cases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tc_id TEXT UNIQUE NOT NULL,
      req_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      expected_result TEXT NOT NULL,
      actual_result TEXT NOT NULL,
      status TEXT DEFAULT 'PASSED',
      executed_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);
  console.log('[DB] SQLite Schema initialized successfully.');
}
