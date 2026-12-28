import { createHmac, timingSafeEqual } from 'node:crypto';
import { config } from '../config/env.js';

function encode(value) { return Buffer.from(JSON.stringify(value)).toString('base64url'); }
function signature(input) {
  return createHmac('sha256', config.jwtSecret).update(input).digest('base64url');
}

export function createToken(user) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const header = encode({ alg: 'HS256', typ: 'JWT' });
  const payload = encode({ sub: user.id, email: user.email, role: user.role, iat: issuedAt, exp: issuedAt + 60 * 60 * 24 * 7 });
  const input = `${header}.${payload}`;
  return `${input}.${signature(input)}`;
}

export function verifyToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  const input = `${parts[0]}.${parts[1]}`;
  const expected = Buffer.from(signature(input));
  const actual = Buffer.from(parts[2]);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    if (!payload.sub || !payload.exp || payload.exp <= Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}
