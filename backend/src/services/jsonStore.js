import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config/env.js';

const pendingWrites = new Map();

export async function readCollection(fileName) {
  const filePath = path.join(config.dataDirectory, fileName);
  try {
    const content = await fs.readFile(filePath, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return [];
  }
}

export async function writeCollection(fileName, records) {
  const filePath = path.join(config.dataDirectory, fileName);
  await fs.mkdir(config.dataDirectory, { recursive: true });
  const previousWrite = pendingWrites.get(filePath) || Promise.resolve();
  const nextWrite = previousWrite.then(async () => {
    const temporaryPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(temporaryPath, `${JSON.stringify(records, null, 2)}\n`, 'utf8');
    await fs.rename(temporaryPath, filePath);
  });
  pendingWrites.set(filePath, nextWrite.catch(() => {}));
  await nextWrite;
}
