import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword } from '../src/services/passwordService.js';

test('password hashes are salted and verify only the original password', async () => {
  const password = 'a-strong-test-password';
  const firstHash = await hashPassword(password);
  const secondHash = await hashPassword(password);

  assert.notEqual(firstHash, secondHash, 'each hash should use a unique salt');
  assert.equal(await verifyPassword(password, firstHash), true);
  assert.equal(await verifyPassword('not-the-password', firstHash), false);
  assert.equal(await verifyPassword(password, 'legacy-plaintext-password'), false);
});
