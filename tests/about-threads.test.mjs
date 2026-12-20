// The About hero may carry faint navy/champagne threads. They must stay in the hero and respect reduced motion.
// Run: node --test tests/about-threads.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const about = readFileSync(new URL('about.html', root), 'utf8');
const hero = about.slice(about.indexOf('<header class="hero"'), about.indexOf('</header>'));

test('three thread layers sit inside the hero, hidden from screen readers', () => {
  assert.match(hero, /<div class="threads" aria-hidden="true">/);
  assert.equal((hero.match(/data-depth=/g) || []).length, 3);
  assert.match(about, /\.threads\{[^}]*pointer-events:none/);
});

test('threads use only navy and champagne', () => {
  const code = about.slice(about.indexOf('/* threads:start */'), about.indexOf('/* threads:end */'));
  assert.ok(code.length > 200);
  assert.deepEqual([...new Set(code.match(/#[0-9a-f]{6}/gi))].sort(), ['#0B1F44', '#C9B37E']);
});

test('reduced motion stops the scroll parallax', () => {
  const code = about.slice(about.indexOf('/* threads:start */'), about.indexOf('/* threads:end */'));
  assert.match(code, /prefers-reduced-motion:\s*reduce/);
  assert.match(code, /if\s*\(still\.matches\)\s*return/);
});

test('no other page has the threads', () => {
  for (const f of readdirSync(root).filter((f) => f.endsWith('.html') && f !== 'about.html'))
    assert.doesNotMatch(readFileSync(new URL(f, root), 'utf8'), /class="threads"/, f);
});
