import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, existsSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import Database from 'better-sqlite3-multiple-ciphers';

test('migration preserves original data and requires the correct encryption key', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'hbird-encryption-'));
  try {
    const original = path.join(dir, 'original.db');
    const encrypted = path.join(dir, 'encrypted.db');
    const keyFile = path.join(dir, 'key');
    const source = new DatabaseSync(original);
    source.exec("CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT); INSERT INTO users VALUES (1, 'demo-record');");
    source.close();
    const env = { ...process.env, HBIRD_LEGACY_DB_PATH: original, HBIRD_DB_PATH: encrypted, HBIRD_KEY_PATH: keyFile };
    const result = spawnSync(process.execPath, ['database/migrate.js'], { cwd: path.resolve(import.meta.dirname, '..'), env, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.ok(existsSync(original));
    assert.notEqual(readFileSync(encrypted).subarray(0, 16).toString(), 'SQLite format 3\u0000');
    const plain = new DatabaseSync(encrypted, { readOnly: true });
    assert.throws(() => plain.prepare('SELECT * FROM users').all());
    plain.close();
    const bad = new Database(encrypted, { readonly: true });
    bad.key(Buffer.alloc(32, 1));
    assert.throws(() => bad.prepare('SELECT * FROM users').all());
    bad.close();
    const good = new Database(encrypted, { readonly: true });
    good.key(Buffer.from(readFileSync(keyFile, 'utf8'), 'hex'));
    assert.equal(good.prepare('SELECT name FROM users').get().name, 'demo-record');
    good.close();
    const again = spawnSync(process.execPath, ['database/migrate.js'], { cwd: path.resolve(import.meta.dirname, '..'), env, encoding: 'utf8' });
    assert.notEqual(again.status, 0);
    unlinkSync(keyFile);
    const noKey = spawnSync(process.execPath, ['server.js'], { cwd: path.resolve(import.meta.dirname, '..'), env, encoding: 'utf8' });
    assert.notEqual(noKey.status, 0);
    assert.equal(existsSync(keyFile), false);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
