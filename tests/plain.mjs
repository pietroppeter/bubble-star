// Tries Bubble Star on tests/plain.html, which has only the script tag and styles that get in the way: the bubble that floats, a
// comment, the export without a revision, Talk, and that nothing of the page's own styles gets into the bar.
//   node tests/plain.mjs [FOLDER FOR PICTURES]
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [shots] = process.argv.slice(2), here = path.dirname(fileURLToPath(import.meta.url)), url = 'file://' + here + '/plain.html';
const browser = await chromium.launch();
const context = await browser.newContext({ ...devices['iPhone 13'], permissions: ['clipboard-read', 'clipboard-write'] });
const page = await context.newPage(), errors = [];
page.on('pageerror', e => errors.push(e.message));
await context.addInitScript(() => {
  window.SpeechRecognition = class extends EventTarget {
    start() { window.voice = this; setTimeout(() => this.onstart?.(), 20); }
    stop() { setTimeout(() => this.onend?.(), 20); }
    abort() {}
    hear(transcript) { this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript }], { isFinal: true })] }); }
  };
});
const rest = ms => page.waitForTimeout(ms), shot = async n => { if (shots) await page.screenshot({ path: path.join(shots, 'plain-' + n + '.png') }); };
const does = what => `.bs-bar [data-do="${what}"]`, box = s => page.locator(s).boundingBox(), text = () => page.evaluate(() => navigator.clipboard.readText());
const style = (s, name) => page.locator(s).evaluate((el, name) => getComputedStyle(el)[name], name);
const pageText = () => page.evaluate(() => [...document.body.children].filter(e => e.id !== 'bubble-star').map(e => e.outerHTML).join(''));

// the bubble floats at the bottom right, and is all there is; it can be dragged, and a drag does not open the review
await page.goto(url); const before = await pageText();
let b = await box('.bs-bubble');
assert.ok(b.width === 48 && b.height === 48 && b.x + b.width <= 390 && b.x > 300 && b.y > 550, JSON.stringify(b));
assert.equal(await page.isVisible('.bs-bar'), false); await shot('0-closed');
await page.mouse.move(b.x + 20, b.y + 20); await page.mouse.down(); await page.mouse.move(b.x + 20, b.y - 80); await page.mouse.move(b.x + 20, b.y - 180); await page.mouse.up();
assert.ok(Math.abs((await box('.bs-bubble')).y - b.y + 200) < 4, 'it moved'); assert.equal(await page.isVisible('.bs-bar'), false);

// open: the bar stands where the bubble was, and nothing of the page's styles is in it
await page.tap('.bs-bubble'); assert.ok(await page.isVisible('.bs-help')); await rest(250); await shot('1-help'); await page.tap('.bs-help .bs-save');
assert.equal(await page.isVisible('.bs-bubble'), false); assert.ok(Math.abs((await box('.bs-bar')).y - b.y + 200) < 20); await shot('2-open');
assert.equal(await style(does('add'), 'textTransform'), 'none'); assert.equal(await style(does('add'), 'fontSize'), '15px'); assert.equal(await style(does('add'), 'backgroundColor'), 'rgba(0, 0, 0, 0)');
assert.equal(await style('.bs-bar', 'letterSpacing'), 'normal'); assert.equal(await style('.bs-bar', 'borderTopStyle'), 'solid');

// a comment on words that cross a link, and one on the whole page
await page.evaluate(() => {
  const p = document.querySelectorAll('p')[2], r = document.createRange(); p.scrollIntoView({ block: 'center' });
  r.setStart(p.firstChild, 2); r.setEnd(p.lastChild, 6); getSelection().removeAllRanges(); getSelection().addRange(r);
});
await rest(100); await page.tap(does('add')); assert.equal(await style('.bs-note', 'letterSpacing'), 'normal'); await page.keyboard.type('Which link?'); await rest(900); await shot('3-comment');
assert.equal(await page.locator('mark.bs-current').count(), 3); assert.equal(await style('mark.bs-mark >> nth=0', 'fontSize'), '18px');
await page.tap('.bs-head [data-do="done"]');
await page.tap(does('add')); await page.keyboard.type('Good page.'); await page.tap('.bs-head [data-do="done"]');
await page.tap(does('export')); await rest(100); const out = await text();
assert.match(out, /^# Review of “A plain page”\n\n```yaml\nformat: bubble-star\/1\ntitle: "A plain page"\npage: "[^"]*plain\.html"\nexported: "[^"]*"\ncomments: 2\ntalks: 0\nmade_with: "Bubble Star [\d.]+"\n```/, out);
assert.match(out, /## 1\. On the whole page\n\nGood page\.[\s\S]*## 2\. In “A plain page”\n\n> third paragraph with a link to somewhere in it\n/, out);

// Talk: the squares are where the finger was, though the page's body has a place of its own; the bar is not something one taps
await page.evaluate(() => document.getElementById('second').scrollIntoView()); await rest(300);
await page.tap(does('talk')); await rest(80); await page.evaluate(() => window.voice.hear('look here')); await rest(1300);
const p = await box('#second'); await page.touchscreen.tap(p.x + 80, p.y + 15); await rest(50); const dot = await box('.bs-dot');
assert.ok(Math.abs(dot.x + dot.width / 2 - p.x - 80) < 2 && Math.abs(dot.y + dot.height / 2 - p.y - 15) < 2, JSON.stringify([p, dot])); await shot('4-talk');
await page.tap(does('talk')); await rest(1350); await page.tap(does('export')); await rest(100);
assert.match(await text(), /### 1\. In “The second section” \(#second\), at 0:0\d[\s\S]*look here \[tap 1\][\s\S]*tap 1, at 0:0\d: the words “…The ⟦second⟧ section…”/);

// a second visit keeps the comments; Clear and Close leave the page as it was
await rest(500); await page.reload(); await rest(200); assert.ok(await page.isVisible('.bs-bar')); assert.equal(await page.textContent(does('next')), '3', 'two comments and a talk');
await page.tap(does('export')); await page.tap(does('clear')); await page.tap(does('clear')); await page.tap(does('mode'));
assert.ok(await page.isVisible('.bs-bubble')); assert.equal(await pageText(), before, 'the page is as it was');

// ?review opens it; the script twice is once; no bubble when the page asks for none, and ?review still opens it
await page.goto(url + '?review'); assert.ok(await page.isVisible('.bs-bar'));
await page.addScriptTag({ path: here + '/../bubble-star.js' }); assert.equal(await page.locator('.bs-bar').count(), 1);
const none = readFileSync(here + '/plain.html', 'utf8').replace('defer>', 'data-button="none" defer>');
const other = await (await browser.newContext()).newPage();
await other.route('http://page.test/**', r => r.request().url().includes('bubble-star.js') ? r.fulfill({ path: here + '/../bubble-star.js' }) : r.fulfill({ contentType: 'text/html', body: none }));
await other.goto('http://page.test/a/'); await other.waitForSelector('#bubble-star', { state: 'attached' }); assert.equal(await other.isVisible('.bs-bubble'), false);
await other.goto('http://page.test/a/?review'); await other.waitForSelector('.bs-bar'); assert.ok(await other.isVisible('.bs-bar'));

// a site that had nimib-review: what a reader left there comes along, once, and stays where it was; what was copied before is not copied again
const moved = await (await browser.newContext({ ...devices['iPhone 13'], permissions: ['clipboard-read', 'clipboard-write'] })).newPage();
const later = readFileSync(here + '/plain.html', 'utf8').replace('defer>', 'data-page="site/a.nim" data-version="3" data-old-page="docs/a.nim" defer>');
await moved.route('https://page.test/**', r => r.request().url().includes('bubble-star.js') ? r.fulfill({ path: here + '/../bubble-star.js' }) : r.fulfill({ contentType: 'text/html', body: r.request().url().includes('empty') ? '' : later }));
await moved.goto('https://page.test/empty');
await moved.evaluate(() => {
  const note = (id, text, at) => ({ id, quote: '', prefix: '', suffix: '', section: null, text, at });
  localStorage.setItem('nimib-review:docs/a.nim@v3', JSON.stringify([note('1', 'On this revision.', '2026-12-30T10:00:00Z')]));
  localStorage.setItem('nimib-review:docs/a.nim@v2', JSON.stringify([note('2', 'Copied before.', '2026-12-28T10:00:00Z'), note('3', 'Never copied.', '2026-12-29T10:00:00Z')]));
  localStorage.setItem('nimib-review-copied:docs/a.nim', '2026-12-28T12:00:00Z');
  localStorage.setItem('nimib-review:docs/b.nim@v3', JSON.stringify([note('4', 'Of another page.', '2026-12-30T10:00:00Z')]));
});
await moved.goto('https://page.test/a/?review'); await moved.tap('.bs-help .bs-save'); assert.equal(await moved.textContent(does('next')), '2', 'with the one of revision 2');
await moved.tap(does('export')); await moved.waitForTimeout(100); const brought = await moved.evaluate(() => navigator.clipboard.readText());
assert.match(brought, /comments: 2\n/, brought); assert.match(brought, /On this revision\./); assert.match(brought, /From page revision 2\.\n\nNever copied\./); assert.doesNotMatch(brought, /Copied before|another page/);
await moved.tap(does('clear')); await moved.tap(does('clear')); await moved.reload(); assert.equal(await moved.isVisible(does('next')), false, 'it comes along once');
assert.equal(await moved.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('nimib-review:')).length), 3, 'the old ones are where they were');
assert.deepEqual(errors, []);
await browser.close(); console.log('plain: all passed');
