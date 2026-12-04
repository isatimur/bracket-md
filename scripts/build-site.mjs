// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme
//   site/shots/<example>.jpg               a screenshot of each example in its own theme
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderBracket } from '../skills/bracket-md/scripts/lib/render.mjs';
import { validate } from '../skills/bracket-md/scripts/lib/validate.mjs';
import { readDoc } from '../skills/bracket-md/scripts/bracket-md.mjs';
import { THEME_IDS, DEFAULT_THEME } from '../skills/bracket-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/bracket-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => /\.ya?ml$/.test(f)).sort();
const pages = [];
for (const file of examples) {
  const name = file.replace(/\.ya?ml$/, '');
  const doc = readDoc(path.join(root, 'examples', file));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderBracket(doc, { theme }));
    pages.push({ out, name, theme, own: (doc.theme || DEFAULT_THEME) === theme });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1800, height: 1300 }, deviceScaleFactor: 1.5 });
  for (const p of pages.filter((x) => x.own)) {
    await openCard(page, p.out);
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${p.out}: the drawing does not fit the page`);
    const target = path.join(shotDir, `${p.name}.jpg`);
    await (await page.$('.sheet')).screenshot({ path: target, type: 'jpeg', quality: 82 });
    console.log(`shot site/shots/${p.name}.jpg`);
  }
  await browser.close();
}
