import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync, backup } from 'node:sqlite';
import Database from 'better-sqlite3-multiple-ciphers';
import { getKey, openEncryptedDatabase } from './encryption.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const source = process.env.HBIRD_LEGACY_DB_PATH || path.join(dir, 'hbird.db');
const target = process.env.HBIRD_DB_PATH || path.join(dir, 'hbird.encrypted.db');
const temporary = `${target}.migration-${process.pid}`;
if (!fs.existsSync(source)) throw new Error('Aktarılacak eski veri tabanı bulunamadı.');
if (fs.existsSync(target)) throw new Error('Şifreli hedef zaten var; üzerine yazılmadı.');
if (fs.existsSync(temporary)) throw new Error('Geçici dosya zaten var; üzerine yazılmadı.');
const key = getKey({ allowCreate: true });
let sourceDb;
let workDb;
try {
  sourceDb = new DatabaseSync(source, { readOnly: true });
  await backup(sourceDb, temporary);
  sourceDb.close(); sourceDb = null;
  workDb = new Database(temporary, { fileMustExist: true });
  workDb.pragma('journal_mode = DELETE');
  workDb.rekey(key);
  workDb.close(); workDb = null;
  const verify = openEncryptedDatabase(temporary);
  try {
    if (verify.pragma('integrity_check', { simple: true }) !== 'ok') throw new Error('Bütünlük denetimi başarısız.');
    verify.prepare('SELECT COUNT(*) FROM users').get();
  } finally { verify.close(); }
  // An exclusive link prevents overwriting an existing target.
  fs.linkSync(temporary, target);
  fs.unlinkSync(temporary);
  console.log('Şifreli kopya oluşturuldu ve doğrulandı. Eski dosya korunuyor.');
} finally {
  if (sourceDb) sourceDb.close();
  if (workDb) workDb.close();
  if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
}
