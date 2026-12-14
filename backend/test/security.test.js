import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { hashPassword, verifyPassword } from '../services/passwordService.js';

test('password hashes use unique salts and verify correctly', () => {
  const first = hashPassword('demo123');
  const second = hashPassword('demo123');
  assert.notEqual(first, second);
  assert.ok(verifyPassword('demo123', first));
  assert.equal(verifyPassword('wrong', first), false);
  assert.equal(verifyPassword('x', 'scrypt:broken'), false);
  assert.ok(verifyPassword('demo123', createHash('sha256').update('demo123').digest('hex')));
});

test('API rejects bad credentials and untrusted browser origins', async (t) => {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'hbird-test-'));
  const child = spawn(process.execPath, ['server.js'], {
    cwd: path.resolve(import.meta.dirname, '..'),
    env: { ...process.env, PORT: '0', HBIRD_DB_PATH: path.join(temp, 'test.db'), HBIRD_KEY_PATH: path.join(temp, 'test.key') },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  t.after(async () => {
    if (child.exitCode === null) {
      child.kill();
      await new Promise(resolve => child.once('exit', resolve));
    }
    await rm(temp, { recursive: true, force: true });
  });
  const url = await new Promise((resolve, reject) => {
    let output = '';
    const timeout = setTimeout(() => reject(new Error(`server startup timed out: ${output}`)), 15000);
    child.stdout.on('data', data => {
      output += data.toString();
      const match = output.match(/http:\/\/127\.0\.0\.1:(\d+)/);
      if (match) { clearTimeout(timeout); resolve(match[0]); }
    });
    child.once('error', reject);
    child.once('exit', code => { clearTimeout(timeout); reject(new Error(`server exited: ${code} ${output}`)); });
  });
  const login = body => fetch(`${url}/api/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  assert.equal((await login({ username: 'fatih' })).status, 400);
  assert.equal((await login({ username: 'fatih', password: 'wrong' })).status, 401);
  assert.equal((await login({ username: 'missing', password: 'wrong' })).status, 401);
  assert.equal((await fetch(`${url}/api/measurements`)).status, 401);
  const correct = await login({ username: 'fatih', password: 'demo123' });
  assert.equal(correct.status, 200);
  const data = await correct.json();
  assert.equal(data.user.username, 'fatih');
  assert.equal(data.user.password_hash, undefined);
  const patientCookie = correct.headers.getSetCookie().findLast(s => s.startsWith('hbird_session=') && !s.startsWith('hbird_session=;')).split(';')[0];
  const doctorLogin = await login({ username: 'dr_demir', password: 'demo123' });
  const doctorCookie = doctorLogin.headers.getSetCookie().findLast(s => s.startsWith('hbird_session=') && !s.startsWith('hbird_session=;')).split(';')[0];
  const familyLogin = await login({ username: 'ayse_aile', password: 'demo123' });
  const familyCookie = familyLogin.headers.getSetCookie().findLast(s => s.startsWith('hbird_session=') && !s.startsWith('hbird_session=;')).split(';')[0];
  const get = (endpoint, cookie) => fetch(`${url}${endpoint}`, { headers: { cookie } });
  const post = (endpoint, cookie, payload) => fetch(`${url}${endpoint}`, { method: 'POST', headers: { cookie, 'content-type': 'application/json' }, body: JSON.stringify(payload) });
  const measurement = await post('/api/measurements', patientCookie, { patient_id: 1, heart_rate: 72, spo2: 98, temperature: 36.4 });
  assert.equal(measurement.status, 201, await measurement.clone().text());
  const manual = await post('/api/measurements', patientCookie, { patient_id: 1, systolic_bp: 120, diastolic_bp: 80, source_type: 'manual_entry', simulation_mode: 'manual' });
  assert.equal(manual.status, 201, await manual.clone().text());
  assert.equal((await get('/api/measurements?requesterUserId=1', doctorCookie)).status, 200);
  assert.equal((await post('/api/permissions/toggle', doctorCookie, { granteeUserId: 2, newStatus: 'revoked' })).status, 403);
  assert.equal((await post('/api/permissions/toggle?patientId=1', patientCookie, { patientId: 2, granteeUserId: 2, newStatus: 'revoked' })).status, 403);
  assert.equal((await post('/api/permissions/toggle', patientCookie, { granteeUserId: 2, newStatus: 'revoked' })).status, 200);
  assert.equal((await get('/api/measurements?requesterUserId=1', doctorCookie)).status, 403);
  assert.equal((await get('/api/measurements/latest', doctorCookie)).status, 403);
  assert.equal((await get('/api/rules', doctorCookie)).status, 403);
  assert.equal((await get('/api/notifications', doctorCookie)).status, 403);
  assert.equal((await get('/api/measurements', familyCookie)).status, 200);
  assert.equal((await post('/api/rules', familyCookie, { metric: 'heart_rate' })).status, 403);
  assert.equal((await post('/api/auth/logout', patientCookie, {})).status, 200);
  assert.equal((await get('/api/measurements', patientCookie)).status, 401);
  assert.equal((await fetch(`${url}/api/measurements`, { headers: { origin: 'https://example.com' } })).status, 403);
  assert.equal((await fetch(`${url}/api/health`)).status, 200);
});
