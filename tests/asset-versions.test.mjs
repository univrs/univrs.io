// Browsers keep CSS and JS for hours, so each link carries a hash of the file: change the file, and the address changes.
// After editing CSS or JS run: node tests/asset-versions.test.mjs --write
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const root = new URL('../', import.meta.url);
const LINK = /((?:href|src)=")((?!https?:|\/\/)[^"?]+\.(?:css|js))(?:\?v=[^"]*)?"/g;
const versioned = (page) => readFileSync(new URL(page, root), 'utf8').replace(LINK, (_, attr, path) => {
  const file = path.startsWith('/') ? new URL('.' + path, root) : new URL(path, new URL(page, root));
  return `${attr}${path}?v=${createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 8)}"`;
});
const pages = execFileSync('git', ['ls-files', '*.html'], { cwd: root, encoding: 'utf8' }).trim().split('\n');

if (process.argv.includes('--write')) for (const p of pages) writeFileSync(new URL(p, root), versioned(p));
else test('every stylesheet and script link carries the current version', () => {
  for (const p of pages) assert.equal(readFileSync(new URL(p, root), 'utf8') === versioned(p), true, `${p}: run node tests/asset-versions.test.mjs --write`);
});
