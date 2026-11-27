// Copies the latest Scholarship Evenings page from the events repo into this site.
// Run: node tools/sync-events.mjs [path-to-events-repo]   then: node tools/build.mjs
import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib.mjs';

const repo = process.argv[2]
  ?? path.resolve(ROOT, '../../Scorp Events/deploy/repos/edulytic-masters-scholarship');
const from = path.join(repo, 'index.html');
const to = path.join(ROOT, 'events', 'index.html');

if (!existsSync(from)) {
  console.error(`No events page at ${from}`);
  process.exit(1);
}
if (existsSync(to) && readFileSync(from).equals(readFileSync(to))) {
  console.log('Events page is already up to date.');
} else {
  copyFileSync(from, to);
  console.log('Events page updated. Now run: node tools/build.mjs');
}
