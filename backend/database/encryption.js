import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { randomBytes } from 'node:crypto';
import Database from 'better-sqlite3-multiple-ciphers';

export const keyPath = process.env.HBIRD_KEY_PATH || path.join(os.homedir(), '.hbird', 'database.key');

export function getKey({ allowCreate }) {
  if (!fs.existsSync(keyPath)) {
    if (!allowCreate) throw new Error('Şifreleme anahtarı bulunamadı. Veri tabanını korumak için yeni anahtar oluşturulmadı.');
    fs.mkdirSync(path.dirname(keyPath), { recursive: true, mode: 0o700 });
    try { fs.writeFileSync(keyPath, randomBytes(32).toString('hex'), { mode: 0o600, flag: 'wx' }); }
    catch (err) { if (err.code !== 'EEXIST') throw err; }
  }
  const key = fs.readFileSync(keyPath, 'utf8').trim();
  if (!/^[a-f0-9]{64}$/i.test(key)) throw new Error('Şifreleme anahtarı geçersiz.');
  return Buffer.from(key, 'hex');
}

export function openEncryptedDatabase(filename) {
  const exists = fs.existsSync(filename);
  const key = getKey({ allowCreate: !exists });
  const db = new Database(filename);
  try {
    db.key(key);
    // A key is checked only when a database page is actually read.
    db.prepare('SELECT count(*) AS n FROM sqlite_master').get();
    return db;
  } catch (err) {
    db.close();
    throw new Error(`Şifreli veri tabanı açılamadı: ${err.message}`);
  }
}
