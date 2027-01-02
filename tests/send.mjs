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
  if (send) assert.equal(/on GitHub/.test(await page.textContent('.bs-help')), /github|pan\.pan/.test(send), 'the window says where a review goes');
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
assert.match(issue.url.searchParams.get('body'), /^# Review of \[“A plain page”\]\(https:\/\/a\.page\/\)\n/); assert.ok(issue.url.searchParams.get('body').includes(words)); assert.equal(issue.copied, '');
const label = await review('https://github.com/someone/pages/issues/new?labels=review', words, 'label');
assert.equal(label.url.searchParams.get('labels'), 'review'); assert.ok(label.url.searchParams.get('body').includes(words));
// the longest that still travels in the link: with the address encoded once more, as GitHub does for a reader who has to sign in, it is under the limit
const most = await review('https://github.com/someone/pages/issues/new', 'plain words, '.repeat(355), 'most');
const twice = encodeURIComponent(most.asked[0]).length; assert.ok(twice > 7000 && twice <= 7680, 'encoded twice: ' + twice);
assert.ok(most.url.searchParams.get('body').includes('plain words, '.repeat(354))); assert.equal(most.copied, '');
const long = await review('https://github.com/someone/pages/issues/new', words + 'long '.repeat(2000), 'long');
assert.ok(long.url.href.length < 1000); assert.match(long.url.searchParams.get('body'), /Paste your review here/); assert.ok(long.copied.includes(words), 'a long one is copied');
await review('https://a.server/reviews/', words, 'other');
const server = await review('https://pan.pan/send/pages', words + 'long '.repeat(2000), 'server');
const parts = new URLSearchParams(server.url.hash.slice(1));
assert.equal(parts.get('title'), 'Review of “A plain page”'); assert.ok(parts.get('review').includes(words + 'long long'));
assert.deepEqual(server.asked.filter(a => !a.includes('favicon')).map(a => a.split('#')[0]), ['https://pan.pan/send/pages'], 'the server is not told what the review says');

// Pictures. pan-pan's page asks for them, and gets them in a message. A window says what to do for GitHub's form, which takes none, before
// anything opens, and for a pan-pan that does not ask, when the reader comes back.
const git = 'https://github.com/someone/pages/issues/new', pan = 'https://pan.pan/send/pages/';
const asks = `<script>addEventListener('message', e => { if (e.origin === 'https://a.page') window.got = e.data.pictures; }); opener.postMessage({ panpan: 'ready for pictures' }, '*')</script>`;
for (const [to, there, text, count, says] of [[git, '', words, 1, /^Your picture is not sentSend takes only the text\. .* press the picture .*into the issue\.Not nowSend the text$/], [git, '', words, 2, /^Your pictures are not sent.* press each picture /],
  [git, '', 'long '.repeat(2000), 1, /^A long review.*has been copied.*Your picture is not in it\. /], [pan, asks, words, 2, null], [pan, '', words, 1, /^Your picture is not sent.*into the issue\.Close$/]]) {
  const context = await browser.newContext({ ...devices['iPhone 13'], permissions: ['clipboard-read', 'clipboard-write'] });
  await context.addInitScript(() => localStorage.setItem('bubble-star-explained', '1'));
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.host !== 'a.page') return route.fulfill({ contentType: 'text/html', body: '<p>there</p>' + there });
    if (url.pathname.endsWith('.js')) return route.fulfill({ contentType: 'text/javascript', body: readFileSync(here + '/../bubble-star.js', 'utf8') });
    route.fulfill({ contentType: 'text/html', body: readFileSync(here + '/plain.html', 'utf8').replace(/<script src="[^"]*"/, m => m + ` data-send="${to}"`) });
  });
  const page = await context.newPage(); await page.goto('https://a.page/'); await page.tap('.bs-bubble');
  await page.tap(does('add')); await page.keyboard.insertText(text);
  for (let i = 1; i <= count; i++) {
    await page.evaluate(async () => {
      const c = document.createElement('canvas'); c.width = 60; c.height = 40; c.getContext('2d').fillRect(0, 0, 60, 40);
      const data = new DataTransfer(); data.items.add(new File([await new Promise(ok => c.toBlob(ok, 'image/png'))], 'x.png', { type: 'image/png' }));
      document.querySelector('.bs-note').dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    });
    await page.waitForFunction(i => document.querySelectorAll('img[alt^="screenshot "]').length === i, i);
  }
  await page.tap('.bs-head [data-do="done"]');
  const windowSays = async () => { await page.waitForSelector('.bs-long'); await page.waitForTimeout(250);
    if (shots) await page.screenshot({ path: path.join(shots, `send-pictures-${new URL(to).host}-${count}-${text.length > 999 ? 'long' : 'short'}.png`) });
    assert.match((await page.innerText('.bs-long form')).replace(/\n+/g, '').trim(), says); };
  let tab;
  if (to === git) {
    await page.tap(does('send')); await windowSays(); assert.equal(context.pages().length, 1, 'nothing opens by itself');
    [tab] = await Promise.all([context.waitForEvent('page'), page.tap('.bs-long .bs-go')]); await tab.waitForLoadState();
    assert.ok(decodeURIComponent(tab.url()).includes('Screenshots:') || text.length > 999);
  } else {
    [tab] = await Promise.all([context.waitForEvent('page'), page.tap(does('send'))]); await tab.waitForLoadState();
    assert.equal(new URLSearchParams(new URL(tab.url()).hash.slice(1)).get('pictures'), String(count));
    if (there) {
      const got = await tab.waitForFunction(() => window.got).then(h => h.jsonValue());
      assert.deepEqual(got.map(p => p.name), ['review-1-1.jpg', 'review-1-2.jpg']); assert.ok(got.every(p => p.data.startsWith('data:image/jpeg;base64,')));
      assert.ok(new URLSearchParams(new URL(tab.url()).hash.slice(1)).get('review').includes('Screenshots: review-1-1.jpg, review-1-2.jpg'), 'the text calls them the same');
    }
    await page.bringToFront(); await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    if (there) { await page.waitForTimeout(1700); assert.equal(await page.isVisible('.bs-long'), false, 'they were handed over: no window'); } else await windowSays();
  }
  await page.bringToFront(); assert.equal(await page.textContent('.bs-count'), '1', 'the comment and its pictures are still here');
  await context.close();
}

// a second Send has only what is new, a third one everything; a talk goes on as a new one; another page says what waits here
{
  const context = await browser.newContext({ ...devices['iPhone 13'], permissions: ['clipboard-read', 'clipboard-write'] }), errors = [];
  await context.addInitScript(() => { window.voices = []; window.SpeechRecognition = window.webkitSpeechRecognition = class extends EventTarget {
    constructor() { super(); window.voices.push(this); this.results = []; } start() { setTimeout(() => this.onstart && this.onstart(), 5); } stop() {} abort() {}
    hear(text) { const r = [{ transcript: text }]; r.isFinal = true; this.results.push(r); this.onresult({ resultIndex: this.results.length - 1, results: this.results }); } }; });
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.host !== 'a.page') return route.fulfill({ contentType: 'text/html', body: '<p>there</p>' });
    if (url.pathname.endsWith('.js')) return route.fulfill({ contentType: 'text/javascript', body: readFileSync(here + '/../bubble-star.js', 'utf8') });
    const name = url.pathname.slice(1, -1);
    route.fulfill({ contentType: 'text/html', body: readFileSync(here + '/plain.html', 'utf8').replace('A plain page</title>', (name || 'A plain page') + '</title>').replace(/<script src="[^"]*"/, '<script src="/bubble-star.js" data-send="https://github.com/someone/pages/issues/new"') });
  });
  const page = await context.newPage(); page.on('pageerror', e => errors.push(e.message));
  const note = async words => { await page.tap(does('add')); await page.keyboard.insertText(words); await page.tap('.bs-head [data-do="done"]'); };
  const send = async () => { const [tab] = await Promise.all([context.waitForEvent('page'), page.tap(does('send'))]); await tab.waitForLoadState(); const body = new URL(tab.url()).searchParams.get('body'); await tab.close(); return body; };
  const picture = async name => { if (shots) await page.screenshot({ path: path.join(shots, name + '.png') }); };
  const say = async words => { await page.tap(does('talk')); await page.waitForTimeout(40); await page.evaluate(w => window.voices.at(-1).hear(w), words); await page.tap(does('talk')); await page.waitForTimeout(1300); };
  await page.goto('https://a.page/first/'); await page.tap('.bs-bubble'); await page.tap('.bs-help .bs-save');
  await note('The first one.'); await say('the first talk'); const one = await send();
  assert.match(one, /The first one/); assert.match(one, /the first talk/); assert.doesNotMatch(one, /sent_before/);
  assert.equal(await page.textContent(does('send')), 'Send again'); await picture('again');
  const bar = await page.locator('.bs-bar').boundingBox(); assert.ok(bar.x >= 0 && bar.x + bar.width <= 390, 'the bar fits: ' + JSON.stringify(bar));
  await note('The second one.'); await say('the second talk'); assert.equal(await page.textContent(does('send')), 'Send'); const two = await send();
  assert.match(two, /The second one/); assert.match(two, /the second talk/); assert.doesNotMatch(two, /The first one|the first talk/); assert.match(two, /comments: 1\ntalks: 1\nsent_before: 2\n/);
  const all = await send(); for (const w of ['The first one', 'The second one', 'the first talk', 'the second talk']) assert.ok(all.includes(w), w);
  await page.reload(); assert.equal(await page.textContent(does('send')), 'Send again', 'kept after a reload');
  await page.tap(does('next')); await page.locator('.bs-note').focus(); await page.keyboard.insertText('Changed. '); await page.tap('.bs-head [data-do="done"]');
  const three = await send(); assert.match(three, /Changed/); assert.match(three, /comments: 1\ntalks: 0\nsent_before: 3\n/);
  await page.tap(does('export')); await page.waitForTimeout(50); assert.match(await page.evaluate(() => navigator.clipboard.readText()), /comments: 2\ntalks: 2\nmade_with/, 'Export copies everything');
  // another page: nothing waits on the first, which was sent
  const others = '.bs-others'; await page.goto('https://a.page/second/'); await page.tap('.bs-bubble'); assert.equal(await page.isVisible(others), false);
  await note('On the second page.'); await page.goto('https://a.page/third/'); await page.tap('.bs-bubble');
  assert.equal(await page.textContent(others), 'Also waiting: 1 on second'); await picture('others');
  await note('On the third page.'); assert.equal(await page.isVisible(others), false, 'not while a comment here waits');
  await page.tap(does('export')); await page.waitForTimeout(50); assert.equal(await page.textContent(others), 'Also waiting: 1 on second'); await picture('others-after');
  await page.goto('https://a.page/first/'); assert.equal(await page.isVisible(others), false); await page.tap(does('clear').replace('clear', 'export')); await page.waitForTimeout(50);
  assert.equal(await page.textContent(others), 'Also waiting: 1 on second', 'the third was copied');
  await page.tap(others + ' a'); await page.waitForURL('**/second/?review'); assert.ok(await page.isVisible('.bs-bar'));
  // what an older revision left is counted on its page, and can be read and deleted there; the line names each page
  await page.evaluate(() => { localStorage.setItem('bubble-star:/fourth/@v3', JSON.stringify([{ id: 'c1', quote: 'A second paragraph', prefix: '', suffix: '', section: { title: '', id: '' }, text: 'An old one.', at: '2030-01-01T10:00:00.000Z' }]));
    localStorage.setItem('bubble-star-talks:/fourth/@v2', JSON.stringify([{ at: '2030-01-01T09:00:00.000Z', lasted: '0:09', taps: 0, text: 'An old talk.' }])); });
  await page.goto('https://a.page/fourth/?review'); assert.equal(await page.textContent(does('next')), '2'); assert.equal(await page.locator('mark.bs-mark').count(), 1); await page.tap('mark.bs-mark');
  assert.equal(await page.textContent('.bs-note'), 'An old one.'); assert.equal(await page.textContent('.bs-whole'), 'revision 3'); assert.equal(await page.evaluate(() => document.querySelector('.bs-note').isContentEditable), false); await page.waitForTimeout(400); await picture('older');
  await page.tap('.bs-head [data-do="next"]'); assert.equal(await page.textContent('.bs-note'), 'An old talk.'); await page.tap('.bs-head [data-do="done"]');
  await page.goto('https://a.page/fifth/?review'); assert.equal(await page.textContent(others), 'Also waiting: 2 on fourth, 1 on second'); await picture('others-named');
  await page.tap(others + ' a >> nth=0'); await page.waitForURL('**/fourth/?review'); await page.tap(does('next')); for (const i of [1, 2]) await page.tap('.bs-head [data-do="delete"]');
  assert.equal(await page.textContent(does('next')), '1'); assert.equal(await page.evaluate(() => localStorage.getItem('bubble-star:/fourth/@v3')), null); assert.ok(await page.evaluate(() => localStorage.getItem('bubble-star-talks:/fourth/@v2')));
  await page.tap(does('export')); await page.waitForTimeout(50); assert.match(await page.evaluate(() => navigator.clipboard.readText()), /From page revision 2[\s\S]*An old talk/); assert.ok(await page.evaluate(() => localStorage.getItem('bubble-star-talks:/fourth/@v2')), 'kept after Export');
  await page.goto('https://a.page/second/?review');
  // Delete asks, except for a comment with nothing in it
  await page.tap(does('next')); await page.tap('.bs-head [data-do="delete"]'); assert.equal(await page.textContent('.bs-danger'), 'Delete?'); await page.waitForTimeout(500); await picture('delete');
  await page.locator('.bs-note').focus(); await page.keyboard.insertText('No, keep it. '); assert.equal(await page.textContent('.bs-danger'), 'Delete');
  await page.tap('.bs-head [data-do="delete"]'); await page.tap('.bs-head [data-do="delete"]'); assert.equal(await page.isVisible('.bs-panel'), false); assert.equal(await page.isVisible(does('next')), false);
  await page.tap(does('add')); await page.tap('.bs-head [data-do="delete"]'); assert.equal(await page.isVisible('.bs-panel'), false);
  assert.deepEqual(errors, []); await context.close();
}
await browser.close(); console.log('send: all passed');
