// Tries the page What this browser keeps, with comments that Bubble Star itself has written on tests/plain.html and with some from before it: what
// it lists, that its text is the one of Export, that what is copied no longer waits, that Delete takes only what is selected.
//   node tests/kept.mjs [FOLDER FOR PICTURES]
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [shots] = process.argv.slice(2), here = path.dirname(fileURLToPath(import.meta.url)), errors = [];
const browser = await chromium.launch();
const context = await browser.newContext({ ...devices['iPhone 13'], permissions: ['clipboard-read', 'clipboard-write'] });
const file = f => readFileSync(path.join(here, f), 'utf8');
await context.route('**/*', route => {
  const { pathname } = new URL(route.request().url());
  if (pathname.endsWith('kept.js')) return route.fulfill({ contentType: 'text/javascript', body: file('../docs/assets/kept.js') });
  if (pathname.endsWith('.js')) return route.fulfill({ contentType: 'text/javascript', body: file('../bubble-star.js') });
  route.fulfill({ contentType: 'text/html', body: pathname === '/kept/' ? '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><div id="kept"></div><script src="kept.js"></script>'
    : file('plain.html').replace(/<script src="[^"]*"/, m => m + ` data-kept="/kept/" data-version="4" data-source="docs${pathname}x.nim" data-title="Page ${pathname}"`) });
});
const page = await context.newPage(); page.on('pageerror', e => errors.push(e.message));
const copied = () => page.evaluate(() => navigator.clipboard.readText()), cards = () => page.locator('.kept-item').count(), sum = () => page.textContent('.kept-sum');
const choice = () => page.locator('.kept-choice button').allTextContents(), bar = () => page.textContent('.kept-bar span');
const tick = n => page.tap(`.kept-item input >> nth=${n}`);

await page.goto('https://a.page/kept/'); assert.equal(await sum(), 'This browser keeps no comments for a.page.'); assert.equal(await page.isVisible('.kept-bar'), false);
await page.evaluate(() => {
  const set = (k, v) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)), section = { title: 'The first section', id: 'first' };
  const note = (id, text, more) => ({ id, quote: 'A second paragraph', prefix: 'x ', suffix: ', long', section, text, at: '2026-12-30T10:00:00Z', ...more });
  localStorage.setItem('bubble-star-explained', '1');
  set('bubble-star:/one/@v3', [note('a', 'Of an older revision.', { commit: 'abc1234', images: ['data:image/gif;base64,R0lGODlhAQABAAAAACw='] }), note('b', '<img src=x onerror=alert(1)>', { quote: '' }), note('e', '')]);
  set('bubble-star-talks:/one/@v2', [{ at: '2026-12-29T10:00:00.000Z', lasted: '0:09', taps: 0, text: '### 1. At the top, at 0:00\n\nA talk.' }]);
  set('bubble-star:/two/@v1', [note('c', 'Of a page with no address.')]);
  set('bubble-star-copied:/three/', '2027-01-01T00:00:00Z'); set('bubble-star:/three/@v1', [note('d', 'Copied long ago.')]);
  set('nimib-review:docs/old.nim@v5', [note('o', 'Before Bubble Star.')]); set('nimib-review:/two/@v1', [note('c', 'The same, which came along.')]);
});
// Bubble Star on that page, and its Export, before anything is marked as copied
await page.goto('https://a.page/one/?review'); await page.tap('.bs-bar [data-do="add"]'); await page.keyboard.insertText('A new one.'); await page.tap('.bs-head [data-do="done"]');
await page.evaluate(() => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (!/copied/.test(k)) set.call(this, k, v); }; });
await page.tap('.bs-bar [data-do="export"]'); await page.waitForTimeout(100); const exported = await copied();

await page.goto('https://a.page/kept/');
assert.match(await sum(), /^6 comments and 1 talk, on 4 pages\. They fill less than 1%/); assert.deepEqual(await choice(), ['Not copied yet: 5', 'All: 7']); assert.equal(await cards(), 5);
assert.equal(await page.locator('#kept h3 a').count(), 1); assert.equal(await page.getAttribute('#kept h3 a', 'href'), '/one/?review');
assert.equal(await page.locator('#kept img').count(), 1, 'the screenshot, and no image from the words of a comment');
if (shots) await page.screenshot({ path: path.join(shots, 'kept.png') });
await page.tap('.kept-these'); assert.equal(await bar(), '4 selected'); await page.tap('.kept-copy'); await page.waitForTimeout(100);
// the same comments and talks, in the same words: what differs is the head, and that the list names the revision of each
const body = t => t.slice(t.indexOf('```\n\n') + 5).split(/\n(?=## )/).map(s => s.replace(/^## (Talk )?\d+/, '## $1n').replace(/From page revision 4\.\n\n/, '').replace(/\(Not found on the page any more\.\)\n\n/, '').replace(/review-\S+\.jpg/, 'JPG').trim()).sort();
const text = await copied(); assert.deepEqual(body(text), body(exported)); assert.match(text, /^# Review of \[“Page \/one\/”\]\(https:\/\/a\.page\/one\/\)\n[\s\S]*page: "https:\/\/a\.page\/one\/"\nsource: "docs\/one\/x\.nim"\n[\s\S]*comments: 3\ntalks: 1\n/);
assert.equal(await bar(), 'Copied 4 ✓'); assert.deepEqual(await choice(), ['Not copied yet: 1', 'All: 7']); assert.equal(await cards(), 5, 'they stay in sight until the next press');
await page.reload(); assert.equal(await cards(), 1); await page.tap('.kept-choice button >> nth=1'); assert.equal(await cards(), 7);
assert.match(await page.textContent('#kept'), /nobody knows if it was copied/);

// the bar no longer counts what was copied here, and links the list
await page.goto('https://a.page/four/?review'); assert.equal(await page.isVisible('.bs-others'), false, 'all with an address are copied');
await page.evaluate(() => { const k = 'bubble-star:/one/@v3', l = JSON.parse(localStorage.getItem(k)); l[0].text = 'Changed since.'; localStorage.setItem(k, JSON.stringify(l)); });
await page.reload(); assert.equal(await page.textContent('.bs-others'), 'Also waiting: 1 on Page /one/. See them all'); if (shots) await page.screenshot({ path: path.join(shots, 'kept-bar.png') });
await page.goto('https://a.page/one/?review'); assert.equal(await page.textContent('.bs-bar [data-do="next"]'), '2', 'the new one, and the older one that changed');

// Delete takes what is selected, at the second press
await page.goto('https://a.page/kept/'); await page.tap('.kept-choice button >> nth=1'); const all = await cards();
const n = (await page.locator('.kept-item').allTextContents()).findIndex(t => t.includes('Changed since.')); await tick(n);
await page.tap('.kept-delete'); assert.equal(await cards(), all); assert.equal(await page.textContent('.kept-delete'), 'Delete 1?'); await page.tap('.kept-delete');
assert.equal(await cards(), all - 1); assert.equal(await bar(), 'Deleted 1');
assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('bubble-star:/one/@v3')).map(x => x.id)), ['b', 'e']);
assert.ok(await page.evaluate(() => localStorage.getItem('bubble-star-talks:/one/@v2')));

// the example touches nothing
const before = await page.evaluate(() => JSON.stringify(localStorage)); await page.goto('https://a.page/kept/?example'); assert.match(await sum(), /^An example/);
await page.tap('.kept-bar button'); await page.tap('.kept-delete'); await page.tap('.kept-delete'); assert.equal(await page.evaluate(() => JSON.stringify(localStorage)), before);
assert.deepEqual(errors, []); await browser.close(); console.log('kept: all passed');
