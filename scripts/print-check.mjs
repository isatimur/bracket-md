// Prove the print layout: render every example in every theme on its paper sizes,
// print each to PDF in Chromium, and require exactly one landscape page, nothing
// spilling, and names that print at a readable size.
// Examples without a "paper" field print on A4, US Letter and A3; examples that name
// a paper (the 32-entrant bracket asks for A3) print on that paper.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderBracket } from '../skills/bracket-md/scripts/lib/render.mjs';
import { validate } from '../skills/bracket-md/scripts/lib/validate.mjs';
import { readDoc } from '../skills/bracket-md/scripts/bracket-md.mjs';
import { THEME_IDS } from '../skills/bracket-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

const EXPECTED_PAGES = 1;
// A name is 12 design pixels tall before scaling. Below 6 pt it is too small to read on paper.
const NAME_PX = 12;
const MIN_PT = 6;

const examples = readdirSync(path.join(root, 'examples')).filter((f) => /\.ya?ml$/.test(f)).sort();
if (!examples.length) throw new Error('no examples to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = readDoc(path.join(root, 'examples', file));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const papers = doc.paper ? [doc.paper] : ['a4', 'letter', 'a3'];
  for (const theme of THEME_IDS) {
    for (const paper of papers) {
      const name = `${path.basename(file).replace(/\.ya?ml$/, '')}-${theme}-${paper}`;
      const html = path.join(outDir, `${name}.html`);
      writeFileSync(html, renderBracket(doc, { theme, paper }));
      await openCard(page, html);
      await page.emulateMedia({ media: 'print' });
      const fit = await page.evaluate(() => ({
        fit: document.documentElement.dataset.fit,
        scale: Number(document.querySelector('.sheet')?.dataset.scale || 0),
      }));
      const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
      await page.emulateMedia({ media: 'screen' });
      const pages = countPdfPages(pdf);
      const pt = Math.round(NAME_PX * fit.scale * 0.75 * 10) / 10;
      const ok = pages === EXPECTED_PAGES && fit.fit === 'ok' && pt >= MIN_PT;
      total++;
      if (!ok) failures++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages} page${pages === 1 ? '' : 's'}, fit=${fit.fit}, names ${pt} pt`);
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print on ${EXPECTED_PAGES} page at a readable size (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
