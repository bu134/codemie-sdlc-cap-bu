#!/usr/bin/env node

// =============================================================================
// scripts/validate.js — Dependency & File Validation Script
// JIRA: EPMCDMETST-83876, EPMCDMETST-83882
//
// Usage:
//   node scripts/validate.js
//   npm run validate
//
// Reads package.json, checks required dependencies and devDependencies,
// checks required source files exist on disk.
// Exits with code 0 on success, code 1 on any failure.
// =============================================================================

'use strict';

const fs   = require('fs');
const path = require('path');

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------
const ROOT = path.resolve(__dirname, '..');

const REQUIRED_DEPENDENCIES = [
  'express',
  'better-sqlite3',
];

const REQUIRED_DEV_DEPENDENCIES = [
  'nodemon',
  'jest',
  'supertest',
];

const REQUIRED_FILES = [
  'server.js',
  'package.json',
  'db/database.js',
  'routes/todos.js',
  'public/index.html',
  'public/app.js',
  'public/style.css',
  'scripts/build.sh',
  'scripts/init-db.js',
  'scripts/validate.js',
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
let passed = 0;
let failed = 0;

function pass(label) {
  console.log(`  ✓  ${label}`);
  passed++;
}

function fail(label) {
  console.log(`  ✗  ${label}`);
  failed++;
}

function section(title) {
  console.log('');
  console.log(`── ${title} ${'─'.repeat(Math.max(0, 48 - title.length))}`);
}

// ---------------------------------------------------------------------------
// 1. Load package.json
// ---------------------------------------------------------------------------
console.log('==============================================');
console.log('  Todo App — Validation Report');
console.log('==============================================');

const pkgPath = path.join(ROOT, 'package.json');
let pkg;

section('package.json');

if (!fs.existsSync(pkgPath)) {
  console.error('  FATAL: package.json not found at', pkgPath);
  process.exit(1);
}

try {
  pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  pass('package.json found and valid JSON');
} catch (err) {
  console.error('  FATAL: package.json is not valid JSON:', err.message);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// 2. Check production dependencies
// ---------------------------------------------------------------------------
section('Production Dependencies');

const deps = pkg.dependencies || {};

for (const dep of REQUIRED_DEPENDENCIES) {
  if (deps[dep]) {
    pass(`"${dep}" listed in dependencies (${deps[dep]})`);
  } else {
    fail(`"${dep}" is MISSING from dependencies`);
  }
}

// ---------------------------------------------------------------------------
// 3. Check devDependencies
// ---------------------------------------------------------------------------
section('Dev Dependencies');

const devDeps = pkg.devDependencies || {};

for (const dep of REQUIRED_DEV_DEPENDENCIES) {
  if (devDeps[dep]) {
    pass(`"${dep}" listed in devDependencies (${devDeps[dep]})`);
  } else {
    fail(`"${dep}" is MISSING from devDependencies`);
  }
}

// ---------------------------------------------------------------------------
// 4. Check npm scripts
// ---------------------------------------------------------------------------
section('npm Scripts');

const REQUIRED_SCRIPTS = ['start', 'dev', 'test', 'build', 'init-db', 'validate'];
const scripts = pkg.scripts || {};

for (const script of REQUIRED_SCRIPTS) {
  if (scripts[script]) {
    pass(`"${script}" script defined → "${scripts[script]}"`);
  } else {
    fail(`"${script}" script is MISSING from package.json scripts`);
  }
}

// ---------------------------------------------------------------------------
// 5. Check required files on disk
// ---------------------------------------------------------------------------
section('Required Files on Disk');

for (const relPath of REQUIRED_FILES) {
  const absPath = path.join(ROOT, relPath);
  if (fs.existsSync(absPath)) {
    pass(`${relPath}`);
  } else {
    fail(`${relPath}  ← FILE NOT FOUND`);
  }
}

// ---------------------------------------------------------------------------
// 6. Check node_modules (warn only — not a hard failure)
// ---------------------------------------------------------------------------
section('node_modules');

const nmPath = path.join(ROOT, 'node_modules');
if (fs.existsSync(nmPath)) {
  pass('node_modules/ directory exists (npm install has been run)');
} else {
  console.log('  ⚠  node_modules/ not found — run `npm install` before starting the app');
  // Not counted as a failure — build script handles this
}

// ---------------------------------------------------------------------------
// 7. Summary
// ---------------------------------------------------------------------------
console.log('');
console.log('==============================================');
console.log('  VALIDATION SUMMARY');
console.log('==============================================');
console.log(`  Passed : ${passed}`);
console.log(`  Failed : ${failed}`);
console.log('');

if (failed === 0) {
  console.log('  RESULT: ALL CHECKS PASSED ✓');
  console.log('==============================================');
  console.log('');
  process.exit(0);
} else {
  console.log(`  RESULT: ${failed} CHECK(S) FAILED ✗`);
  console.log('  Fix the issues above, then re-run: npm run validate');
  console.log('==============================================');
  console.log('');
  process.exit(1);
}
