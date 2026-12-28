import { randomUUID } from 'node:crypto';
import { HttpError } from '../utils/httpError.js';
import { readCollection, writeCollection } from './jsonStore.js';
import { hashPassword, verifyPassword } from './passwordService.js';
import { createToken } from './tokenService.js';

const USERS_FILE = 'users.json';
const publicUser = ({ passwordHash, ...user }) => user;

export async function registerUser({ name, email, password }) {
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanName || !cleanEmail || typeof password !== 'string' || password.length < 8) {
    throw new HttpError(400, 'Enter your name, a valid email and a password with at least 8 characters.');
  }
  const users = await readCollection(USERS_FILE);
  if (users.some((user) => user.email === cleanEmail)) throw new HttpError(409, 'Email already registered.');
  const user = { id: randomUUID(), name: cleanName, email: cleanEmail, passwordHash: await hashPassword(password), role: 'customer', createdAt: new Date().toISOString() };
  users.push(user);
  await writeCollection(USERS_FILE, users);
  return createSession(user);
}

export async function loginUser({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const users = await readCollection(USERS_FILE);
  const user = users.find((candidate) => candidate.email === cleanEmail);
  if (!user || typeof password !== 'string' || !(await verifyPassword(password, user.passwordHash))) {
    throw new HttpError(401, 'Email or password is incorrect.');
  }
  return createSession(user);
}

function createSession(user) {
  return { user: publicUser(user), token: createToken(user) };
}

export async function ensureAdminAccount(email, password) {
  if (!email || !password) return;
  if (password.length < 12) throw new Error('ADMIN_PASSWORD must contain at least 12 characters.');
  const users = await readCollection(USERS_FILE);
  const normalizedEmail = email.trim().toLowerCase();
  const existing = users.find((user) => user.email === normalizedEmail);
  if (existing) return;
  users.push({ id: randomUUID(), name: 'NovaCart Admin', email: normalizedEmail, passwordHash: await hashPassword(password), role: 'admin', createdAt: new Date().toISOString() });
  await writeCollection(USERS_FILE, users);
  console.log(`Bootstrapped admin account for ${normalizedEmail}`);
}
