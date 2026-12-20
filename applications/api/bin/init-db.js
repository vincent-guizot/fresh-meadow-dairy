'use strict';

const { execSync } = require('child_process');
const { ensureDatabase } = require('../scripts/db-create');

async function init() {
  console.log('== Fresh Meadow Dairy API Database Setup ==');
  await ensureDatabase();
  console.log('> Running database migrations...');
  execSync('npx sequelize-cli db:migrate', { stdio: 'inherit' });
  console.log('== Database migration completed successfully! ==');
}

init().catch((error) => {
  console.error('> Database setup failed:', error.message);
  process.exit(1);
});
