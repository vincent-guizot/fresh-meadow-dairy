'use strict';

const { Client } = require('pg');
const allConfigs = require('../config/config.cjs');

async function ensureDatabase() {
  const env = process.env.NODE_ENV || 'development';
  const cfg = allConfigs[env] || allConfigs.development;
  const rawUrl =
    env === 'test'
      ? process.env.TEST_DATABASE_URL || ''
      : process.env.DIRECT_URL || process.env.DATABASE_URL || '';

  const isNeon =
    String(cfg.host || '').toLowerCase().endsWith('.neon.tech') ||
    String(rawUrl).toLowerCase().includes('.neon.tech');

  if (process.env.SKIP_DB_CREATE === 'true' || isNeon) {
    const reason = isNeon ? 'Neon managed PostgreSQL detected' : 'SKIP_DB_CREATE=true';
    console.log(`[db:create] Skipping CREATE DATABASE (${reason}). Using database "${cfg.database}".`);
    return;
  }

  const client = new Client({
    host: cfg.host,
    port: cfg.port,
    user: cfg.username,
    password: cfg.password,
    database: 'postgres',
    ...(cfg.dialectOptions?.ssl ? { ssl: { rejectUnauthorized: false } } : {}),
  });

  try {
    await client.connect();
    const check = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [cfg.database]);
    if (check.rowCount && check.rowCount > 0) {
      console.log(`[db:create] Database "${cfg.database}" already exists on ${cfg.host}:${cfg.port}.`);
    } else {
      const safeName = String(cfg.database).replace(/[^a-zA-Z0-9_-]/g, '');
      await client.query(`CREATE DATABASE "${safeName}"`);
      console.log(`[db:create] Created database "${safeName}" on ${cfg.host}:${cfg.port}.`);
    }
  } finally {
    await client.end();
  }
}

if (require.main === module) {
  ensureDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(`[db:create] Failed: ${err.message}`);
      process.exit(1);
    });
}

module.exports = { ensureDatabase };
