import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return `scrypt:${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}

export function verifyPassword(password, stored) {
  if (typeof password !== 'string' || typeof stored !== 'string' || password.length > 1024) return false;
  try {
    let expected;
    let actual;
    if (/^scrypt:[0-9a-f]{32}:[0-9a-f]{128}$/i.test(stored)) {
      const [, salt, hash] = stored.split(':');
      expected = Buffer.from(hash, 'hex');
      actual = scryptSync(password, salt, expected.length);
    } else if (/^[0-9a-f]{64}$/i.test(stored)) {
      // Existing demo databases used SHA-256; upgrade only after successful login.
      expected = Buffer.from(stored, 'hex');
      actual = createHash('sha256').update(password).digest();
    } else return false;
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}
