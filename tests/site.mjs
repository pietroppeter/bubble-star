// Opens every built page at a phone's size: nothing is wider than the screen, the bubble opens the review, the ? window leads to a page
// that is there, and the export names the notebook. Then the nimib page that has only the one line.
//   node tests/site.mjs [FOLDER FOR PICTURES]
import { createRequire } from 'node:module';
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [shots] = process.argv.slice(2), top = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), docs = path.join(top, 'docs');
if (!existsSync(docs + '/index.html')) { console.log('site: not built, not tested (nim r docs/all.nim)'); process.exit(process.env.CI ? 1 : 0); }
const browser = await chromium.launch(), errors = [];
const context = await browser.newContext({ ...devices['iPhone 13'], permissions: ['clipboard-read', 'clipboard-write'] });
await context.addInitScript(() => localStorage.setItem('bubble-star-explained', '1'));
async function tryPage(file, source) {
  const page = await context.newPage(); page.on('pageerror', e => errors.push(file + ': ' + e.message));
  await page.goto('file://' + file);
  if (shots) await page.screenshot({ path: path.join(shots, 'site-' + path.relative(top, file).replace(/\W+/g, '-') + '.png') });
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert.ok(wide <= 0, file + ' is wider than a phone by ' + wide);
  await page.tap('[data-bubble-star], .bs-bubble'); await page.tap('.bs-bar [data-do="add"]'); await page.keyboard.type('A note.');
  await page.tap('.bs-head [data-do="done"]'); await page.tap('.bs-bar [data-do="export"]'); await page.waitForTimeout(100);
  const out = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(out, source, file + ': ' + out); assert.match(out, /A note\./);
  if (!file.includes('nimib_page')) {   // the published script names its commit
    assert.match(out, /made_with: "Bubble Star [\d.]+, commit [0-9a-f]{7,}"/); assert.match(await page.textContent('.bs-help .bs-build'), /^Version [\d.]+, commit [0-9a-f]{7,}, \d+ \w+ \d{4}/);
  }
  const help = await page.getAttribute('.bs-help .bs-actions a', 'href'); await page.close(); return help;
}
const pages = readdirSync(docs, { recursive: true }).filter(f => f.endsWith('index.html'));
assert.ok(pages.length >= 8, pages.join());
await Promise.all(pages.map(async f => {
  const help = await tryPage(path.join(docs, f), /\nsource: "docs\/[\w/]+\.nim"\nversion: "/);
  assert.ok(existsSync(path.join(docs, path.dirname(f), help.replace(/index\.html$/, ''), 'index.html')), f + ' links ' + help);
}));
assert.equal(await tryPage(path.join(top, 'tests/nimib_page.html'), /title: "[^"]+"[\s\S]*\nsource: "tests\/nimib_page\.nim"/), 'https://pietroppeter.github.io/bubble-star/how-to-review/');
assert.deepEqual(errors, []);
await browser.close(); console.log(`site: ${pages.length} pages and a nimib page, all passed`);
