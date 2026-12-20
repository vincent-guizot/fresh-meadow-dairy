'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const ignoreDirs = new Set(['node_modules', 'uploads', 'coverage', '.git']);

function collectJsFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignoreDirs.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectJsFiles(fullPath, acc);
    } else if (entry.name.endsWith('.js') || entry.name.endsWith('.cjs') || entry.name === 'www') {
      acc.push(fullPath);
    }
  }
  return acc;
}

const files = collectJsFiles(rootDir);
for (const file of files) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}
console.log(`[check-source] Verified syntax of ${files.length} files OK.`);
