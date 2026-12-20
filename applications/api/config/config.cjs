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

function parseConnectionConfig(defaultDbName, urlEnvValue) {
  let host = process.env.DB_HOST || '127.0.0.1';
  let port = parseInt(process.env.DB_PORT || '5432', 10);
  let username = process.env.DB_USER || 'postgres';
  let password = process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : 'admin';
  let database = defaultDbName;
  let ssl = process.env.DB_SSL === 'true';

  if (urlEnvValue && String(urlEnvValue).trim() !== '') {
    try {
      const parsed = new URL(String(urlEnvValue).trim());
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
    } catch {
      // Fallback to discrete DB_* env variables
    }
  }

  const isNeon =
    host.toLowerCase().endsWith('.neon.tech') ||
    String(urlEnvValue || '').toLowerCase().includes('.neon.tech');
  if (isNeon) {
    ssl = true;
  }

  return {
    username,
    password,
    database,
    host,
    port,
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

const devUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;
const testUrl = process.env.TEST_DATABASE_URL;

module.exports = {
  development: parseConnectionConfig(process.env.DB_NAME || 'cms_fmd', devUrl),
  test: parseConnectionConfig(process.env.TEST_DB_NAME || 'cms_fmd_test', testUrl),
  production: parseConnectionConfig(process.env.DB_NAME || 'cms_fmd', devUrl),
};
