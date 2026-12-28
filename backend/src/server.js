import { config, validateConfig } from './config/env.js';
import app from './app.js';
import { ensureAdminAccount } from './services/authService.js';
import { readCollection, writeCollection } from './services/jsonStore.js';

async function startServer() {
  validateConfig();
  await Promise.all(['products.json', 'categories.json', 'orders.json', 'users.json'].map(async (fileName) => {
    try { await readCollection(fileName); }
    catch (error) { throw new Error(`Unable to read ${fileName}: ${error.message}`); }
  }));
  await ensureAdminAccount(config.adminEmail, config.adminPassword);
  if ((await readCollection('users.json')).length === 0) await writeCollection('users.json', []);
  app.listen(config.port, () => console.log(`NovaCart API listening on port ${config.port}`));
}

startServer().catch((error) => {
  console.error('NovaCart API failed to start:', error.message);
  process.exit(1);
});
