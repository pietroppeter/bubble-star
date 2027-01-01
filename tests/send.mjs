// Tries the button Send, on tests/plain.html with a data-send: a new issue on GitHub, one too long for a link, and a server such as
// pan-pan, which gets the review after the #. Nothing leaves this computer: the two addresses are answered here.
//   node tests/send.mjs [FOLDER FOR PICTURES]
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [shots] = process.argv.slice(2), here = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch(), does = what => `.bs-bar [data-do="${what}"]`;

async function review(send, words, name) {   // comments on the page and presses Send: the address that opens, and what the server there is asked
  const context = await browser.newContext({ ...devices['iPhone 13'], permissions: ['clipboard-read', 'clipboard-write'] });
  const asked = [], errors = [];
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.host !== 'a.page') { asked.push(route.request().url()); return route.fulfill({ contentType: 'text/html', body: '<p>there</p>' }); }
    if (url.pathname.endsWith('.js')) return route.fulfill({ contentType: 'text/javascript', body: readFileSync(here + '/../bubble-star.js', 'utf8') });
    route.fulfill({ contentType: 'text/html', body: readFileSync(here + '/plain.html', 'utf8').replace(/<script src="[^"]*"/, m => m + (send ? ` data-send="${send}"` : '')) });
  });
  const page = await context.newPage(); page.on('pageerror', e => errors.push(e.message));
  await page.goto('https://a.page/'); await page.tap('.bs-bubble');
  assert.equal(await page.locator('.bs-help li b', { hasText: /^Send$/ }).count(), send ? 1 : 0);
  if (send) assert.equal(/on GitHub/.test(await page.textContent('.bs-help')), /github/.test(send), 'the window says where a review goes');
  if (shots) { await page.waitForTimeout(300); await page.screenshot({ path: path.join(shots, 'send-' + name + '-help.png') }); }   // it slides in
  await page.tap('.bs-help .bs-save');
  if (send) assert.equal(await page.isVisible(does('send')), false, 'nothing to send yet');
  await page.tap(does('add')); await page.keyboard.insertText(words); await page.tap('.bs-head [data-do="done"]');
  if (!send) { assert.equal(await page.locator(does('send')).count(), 0, 'no address, no button'); await context.close(); return; }
  if (shots) await page.screenshot({ path: path.join(shots, 'send-' + name + '.png') });
  let press = does('send');
  if (name === 'long') {   // a window says so first, and the review is copied already
    await page.tap(press); await page.waitForSelector('.bs-long'); await page.waitForTimeout(250);
    if (shots) await page.screenshot({ path: path.join(shots, 'send-long-window.png') });
    assert.equal(context.pages().length, 1, 'nothing opens by itself'); press = '.bs-long .bs-go';
  }
  const [tab] = await Promise.all([context.waitForEvent('page'), page.tap(press)]);
  await tab.waitForLoadState();
  const bar = await page.locator('.bs-bar').boundingBox();
  assert.ok(bar.x >= 0 && bar.x + bar.width <= 390, 'the bar fits a phone: ' + JSON.stringify(bar));
  assert.equal(await tab.evaluate(() => window.opener), null);
  if (shots) await page.screenshot({ path: path.join(shots, 'send-' + name + '-after.png') });
  await page.bringToFront();
  assert.equal(await page.textContent('.bs-count'), '1', 'the comment is still here');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  assert.deepEqual(errors, []);
  const result = { url: new URL(tab.url()), asked, copied };
  await context.close(); return result;
}

await review('', 'Hello.');
const words = 'Which link? 100% & "more" #2 è così. A last word.';
const issue = await review('https://github.com/someone/pages/issues/new', words, 'github');
assert.equal(issue.url.pathname, '/someone/pages/issues/new'); assert.equal(issue.url.searchParams.get('title'), 'Review of “A plain page”');
assert.match(issue.url.searchParams.get('body'), /^# Review of “A plain page”\n/); assert.ok(issue.url.searchParams.get('body').includes(words)); assert.equal(issue.copied, '');
const label = await review('https://github.com/someone/pages/issues/new?labels=review', words, 'label');
assert.equal(label.url.searchParams.get('labels'), 'review'); assert.ok(label.url.searchParams.get('body').includes(words));
// the longest that still travels in the link: with the address encoded once more, as GitHub does for a reader who has to sign in, it is under the limit
const most = await review('https://github.com/someone/pages/issues/new', 'plain words, '.repeat(355), 'most');
const twice = encodeURIComponent(most.asked[0]).length; assert.ok(twice > 7000 && twice <= 7680, 'encoded twice: ' + twice);
assert.ok(most.url.searchParams.get('body').includes('plain words, '.repeat(354))); assert.equal(most.copied, '');
const long = await review('https://github.com/someone/pages/issues/new', words + 'long '.repeat(2000), 'long');
assert.ok(long.url.href.length < 1000); assert.match(long.url.searchParams.get('body'), /Paste your review here/); assert.ok(long.copied.includes(words), 'a long one is copied');
const server = await review('https://pan.pan/send/pages', words + 'long '.repeat(2000), 'server');
const parts = new URLSearchParams(server.url.hash.slice(1));
assert.equal(parts.get('title'), 'Review of “A plain page”'); assert.ok(parts.get('review').includes(words + 'long long'));
assert.deepEqual(server.asked.filter(a => !a.includes('favicon')).map(a => a.split('#')[0]), ['https://pan.pan/send/pages'], 'the server is not told what the review says');
await browser.close(); console.log('send: all passed');
