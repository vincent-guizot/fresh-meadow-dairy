'use strict';

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const isTest = process.env.NODE_ENV === 'test';
const envTestPath = path.resolve(__dirname, '..', '.env.test');
const envPath = path.resolve(__dirname, '..', '.env');

if (isTest) {
  if (fs.existsSync(envTestPath)) {
    dotenv.config({ path: envTestPath, override: false });
  } else if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath, override: false });
  }
} else if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, override: false });
}

function isPlaceholderUrl(raw) {
  return /<[^>]+>|ep-xxx|your[_-]neon|user:password@host/i.test(raw);
}

function parseValidPgUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || isPlaceholderUrl(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    if (!/^postgres(ql)?:$/i.test(parsed.protocol) || !parsed.hostname) return null;
    return { url: trimmed, parsed };
  } catch {
    return null;
  }
}

function pickValidPgUrl(...candidates) {
  for (const candidate of candidates) {
    const hit = parseValidPgUrl(candidate);
    if (hit) return hit;
  }
  return null;
}

function resolveConnectionConfig({
  defaultDbName,
  isTestEnv = false,
  envSource = process.env,
} = {}) {
  let host = envSource.DB_HOST || 'localhost';
  let port = parseInt(envSource.DB_PORT || '1000', 10);
  let username = envSource.DB_USER || 'postgres';
  let password =
    envSource.DB_PASSWORD !== undefined
      ? envSource.DB_PASSWORD
      : envSource.DB_PASS !== undefined
        ? envSource.DB_PASS
        : 'admin';
  let database = defaultDbName;
  let ssl = envSource.DB_SSL === 'true';

  const picked = isTestEnv
    ? pickValidPgUrl(envSource.TEST_DATABASE_URL)
    : pickValidPgUrl(
        envSource.NEON_DIRECT_URL,
        envSource.NEON_DATABASE_URL,
        envSource.DIRECT_URL,
        envSource.DATABASE_URL,
      );

  const activeUrl = picked ? picked.url : '';
  if (picked) {
    const { parsed } = picked;
    host = parsed.hostname || host;
    port = parsed.port ? parseInt(parsed.port, 10) : 5432;
    username = decodeURIComponent(parsed.username || username);
    password = decodeURIComponent(parsed.password || password);
    const dbFromPath = parsed.pathname.replace(/^\//, '');
    if (dbFromPath) {
      database = decodeURIComponent(dbFromPath);
    }
    const sslMode = parsed.searchParams.get('sslmode');
    if (sslMode && sslMode !== 'disable') {
      ssl = true;
    }
  }

  const isNeon =
    host.toLowerCase().endsWith('.neon.tech') || activeUrl.toLowerCase().includes('.neon.tech');
  if (isNeon && envSource.DB_SSL !== 'false') {
    ssl = true;
  }
  if (envSource.DB_SSL === 'false') {
    ssl = false;
  }

  return {
    username,
    password,
    database,
    host,
    port,
    isNeon,
    dialect: 'postgres',
    logging: false,
    define: {
      underscored: true,
    },
    ...(ssl
      ? {
          dialectOptions: {
            ssl: {
              require: true,
              rejectUnauthorized: false,
            },
          },
        }
      : {}),
  };
}

module.exports = {
  development: resolveConnectionConfig({
    defaultDbName: process.env.DB_NAME || 'cms_fmd',
    isTestEnv: false,
  }),
  test: resolveConnectionConfig({
    defaultDbName: process.env.TEST_DB_NAME || 'cms_fmd_test',
    isTestEnv: true,
  }),
  production: resolveConnectionConfig({
    defaultDbName: process.env.DB_NAME || 'cms_fmd',
    isTestEnv: false,
  }),
  parseValidPgUrl,
  pickValidPgUrl,
  resolveConnectionConfig,
};
