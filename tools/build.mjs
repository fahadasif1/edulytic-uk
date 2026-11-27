// Builds the site into docs/ (the folder GitHub Pages serves). Run: node tools/build.mjs
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT, loadConfig, launchBlockers } from './lib.mjs';
import { layout } from '../src/layout.mjs';
import { home, university, enquire, privacy, notFound } from '../src/pages.mjs';

const config = loadConfig();
const ready = launchBlockers(config).length === 0;
const out = path.join(ROOT, 'docs');

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(path.join(ROOT, 'src', 'assets'), path.join(out, 'assets'), { recursive: true });
cpSync(path.join(ROOT, 'events'), path.join(out, 'events'), { recursive: true });

const pages = [
  home(config),
  ...config.universities.map((u) => university(config, u)),
  enquire(config),
  privacy(config),
  notFound(),
];

for (const page of pages) {
  const isFile = page.path.endsWith('.html');
  const file = path.join(out, isFile ? page.path : path.join(page.path, 'index.html'));
  // The 404 page is served from any depth, so it needs links from the site root.
  const root = page.page === '404'
    ? (config.useCustomDomain ? '/' : config.pagesBasePath)
    : '../'.repeat(page.path.split('/').filter(Boolean).length);
  let html = layout({ config, ready, root, ...page });
  if (page.page === '404') html = html.replaceAll('href="./"', `href="${root}"`).replaceAll('href="../privacy/"', `href="${root}privacy/"`);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, html);
}

writeFileSync(path.join(out, '.nojekyll'), '');
if (config.useCustomDomain) writeFileSync(path.join(out, 'CNAME'), `${config.domain}\n`);

if (ready && config.useCustomDomain) {
  const urls = pages.filter((p) => p.page !== '404').map((p) => p.path).concat('events/');
  writeFileSync(path.join(out, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>https://${config.domain}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: https://${config.domain}/sitemap.xml\n`);
}

console.log(`Built ${pages.length} pages and the events page into docs/${ready ? '' : ' (preview: hidden from search engines)'}`);
