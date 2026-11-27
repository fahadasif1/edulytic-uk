// Run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import vm from 'node:vm';
import { ROOT, loadConfig, launchBlockers } from '../tools/lib.mjs';

function script() {
  const rows = [];
  const cache = new Map();
  const sheet = {
    getLastRow: () => rows.length,
    appendRow: (r) => rows.push(r),
    setFrozenRows: () => {},
  };
  const context = vm.createContext({
    console: { error: () => {} },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => sheet }) },
    LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k), put: (k, v) => cache.set(k, v) }) },
    ContentService: { MimeType: {}, createTextOutput: (text) => ({ setMimeType: () => JSON.parse(text) }) },
  });
  vm.runInContext(readFileSync(path.join(ROOT, 'apps-script', 'Code.gs'), 'utf8'), context);
  const post = (data) => context.doPost({ postData: { contents: JSON.stringify(data) } });
  return { rows, post, context };
}

const good = {
  name: 'Test Person', email: 'test@example.com', phone: '07000 000000', city: 'Leeds',
  visa: 'graduate', university: 'university-of-law', duration: '2-year',
  subject: '', message: '', consent: true, website: '', page: 'http://localhost/enquire/',
};

test('a complete enquiry is saved once', () => {
  const { rows, post } = script();
  assert.equal(post(good).ok, true);
  assert.equal(post(good).ok, true);
  assert.equal(rows.length, 2, 'header plus one row, resend ignored');
  assert.equal(rows[1].length, rows[0].length);
  assert.equal(rows[1][3], "'07000 000000", 'leading zero kept');
});

test('formulas are stored as text', () => {
  const { rows, post } = script();
  post({ ...good, name: '=HYPERLINK("x")', message: '@cmd' });
  assert.equal(rows[1][1], '\'=HYPERLINK("x")');
  assert.equal(rows[1][9], "'@cmd");
});

test('bad or incomplete enquiries are rejected', () => {
  const { rows, post, context } = script();
  for (const bad of [
    { name: '' }, { email: 'nope' }, { phone: '1' }, { visa: 'x' }, { university: 'x' }, { consent: false },
  ]) {
    assert.equal(post({ ...good, ...bad }).ok, false, JSON.stringify(bad));
  }
  assert.equal(context.doPost({ postData: { contents: 'not json' } }).ok, false);
  assert.equal(rows.length, 0);
});

test('the hidden bot field saves nothing', () => {
  const { rows, post } = script();
  assert.equal(post({ ...good, website: 'spam' }).ok, true);
  assert.equal(rows.length, 0);
});

test('form choices match what the script accepts', () => {
  execFileSync('node', [path.join(ROOT, 'tools', 'build.mjs')]);
  const html = readFileSync(path.join(ROOT, 'docs', 'enquire', 'index.html'), 'utf8');
  const { context } = script();
  for (const [name, allowed] of Object.entries(context.CHOICES)) {
    const block = html.split(`name="${name}"`)[1].split('</select>')[0];
    const offered = [...block.matchAll(/value="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual([...offered].sort(), [...allowed].sort(), name);
  }
});

test('the site builds, links resolve and it stays hidden until ready', () => {
  execFileSync('node', [path.join(ROOT, 'tools', 'build.mjs')]);
  execFileSync('node', [path.join(ROOT, 'tools', 'check.mjs')]);
  const html = readFileSync(path.join(ROOT, 'docs', 'index.html'), 'utf8');
  const blocked = launchBlockers(loadConfig()).length > 0;
  assert.equal(html.includes('noindex'), blocked);
});

test('the events page is copied unchanged', () => {
  const a = readFileSync(path.join(ROOT, 'events', 'index.html'));
  const b = readFileSync(path.join(ROOT, 'docs', 'events', 'index.html'));
  assert.ok(a.equals(b));
});
