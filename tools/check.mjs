// Checks the built site. Run: node tools/check.mjs          (links and files)
//                            node tools/check.mjs --launch (also fails while placeholders remain)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { ROOT, loadConfig, launchBlockers } from './lib.mjs';

const out = path.join(ROOT, 'docs');
const config = loadConfig();
const problems = [];

const walk = (dir) => readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));

if (!existsSync(out)) {
  console.error('docs/ is missing. Run: node tools/build.mjs');
  process.exit(1);
}

const pages = walk(out).filter((f) => f.endsWith('.html'));
for (const file of pages) {
  const name = path.relative(out, file);
  if (name.startsWith('events')) continue; // copied as-is from the events repo
  const html = readFileSync(file, 'utf8');
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]*)"/g)) {
    if (/^(https?:|mailto:|tel:|#)/.test(url)) continue;
    const clean = url.split(/[?#]/)[0];
    let target = clean.startsWith('/')
      ? path.join(out, clean.replace(config.useCustomDomain ? '/' : config.pagesBasePath, ''))
      : path.resolve(path.dirname(file), clean || '.');
    if (existsSync(target) && statSync(target).isDirectory()) target = path.join(target, 'index.html');
    if (!existsSync(target)) problems.push(`${name}: broken link ${url}`);
  }
  if (/\bundefined\b|\[object Object\]|\bNaN\b/.test(html)) problems.push(`${name}: contains a template error`);
}

const eventsCopy = path.join(out, 'events', 'index.html');
if (!existsSync(eventsCopy)) problems.push('events page is missing from docs/');

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`OK: ${pages.length} pages, no broken internal links.`);

const blockers = launchBlockers(config);
if (blockers.length) {
  console.log(`\nBefore launch (${blockers.length}):\n- ${blockers.join('\n- ')}`);
  if (process.argv.includes('--launch')) process.exit(1);
}
