// Tries Bubble Star in Chromium at a phone's size, on tests/header.html: the bar, the comment's box, both moved, the export, and Talk
// with a stand-in for the voice that stops by itself and starts a phrase over, as Safari may.
//   node tests/bubble.mjs [FOLDER FOR PICTURES]
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [shots] = process.argv.slice(2), here = path.dirname(fileURLToPath(import.meta.url)), url = 'file://' + here + '/header.html';
const browser = await chromium.launch();
const context = await browser.newContext({ ...devices['iPhone 13'], userAgent: devices['Pixel 7'].userAgent, permissions: ['clipboard-read', 'clipboard-write'] });
const page = await context.newPage(), errors = [];
page.on('pageerror', e => errors.push(e.message));
await context.addInitScript(() => {
  window.voices = [];
  // Safari's settings for sound: a page that sets them can leave the next start of the microphone without words
  window.sounds = []; Object.defineProperty(navigator, 'audioSession', { value: { get type() { return 'auto'; }, set type(t) { window.sounds.push(t); }, state: 'active' } });
  window.SpeechRecognition = window.webkitSpeechRecognition = class extends EventTarget {
    // window.mute: what an iPhone may do from the second start on, no start, no words, no error and no end
    start() { window.voices.push(this); this.res = []; this.mute = window.mute; if (!this.mute) setTimeout(() => { this.dispatchEvent(new Event('start')); this.onstart?.(); }, 20); }
    stop() { if (!this.mute && !window.endless) setTimeout(() => this.onend?.(), 50); }
    abort() { this.gone = true; if (!this.mute) setTimeout(() => this.onend?.(), 20); }
    hear(i, transcript, isFinal) { this.res[i] = Object.assign([{ transcript }], { isFinal }); this.onresult({ resultIndex: i, results: this.res }); }
  };
});
const rest = ms => page.waitForTimeout(ms);
const shot = async n => { if (shots) await page.screenshot({ path: path.join(shots, n + '.png') }); };
const hear = (t, f = false) => page.evaluate(([t, f]) => window.voices.at(-1).hear(0, t, f), [t, f]);
const does = what => `.bs-bar [data-do="${what}"]`;
const box = s => page.locator(s).boundingBox();
const text = () => page.evaluate(() => navigator.clipboard.readText());

// nothing floats over a page that is not being reviewed
await page.goto(url);
assert.equal(await page.isVisible('.bs-bar'), false, 'nothing floats');
const bubble = '[data-bubble-star]';   // in the header, which is always in sight
const icon = () => page.evaluate(() => [...document.querySelectorAll('[data-bubble-star] .bs-icon > *')].map(e => getComputedStyle(e)).map(s => [s.fill, s.stroke]));
const tapped = () => page.evaluate(() => [...document.querySelectorAll('[data-bubble-star], #bubble-star button')].map(e => getComputedStyle(e).webkitTapHighlightColor));
assert.ok((await tapped()).every(c => c === 'rgba(0, 0, 0, 0)'), 'no square flashes on a tap');
assert.deepEqual(await icon(), [['none', 'rgb(234, 242, 248)'], ['none', 'rgb(234, 242, 248)']], 'closed, it has the colour of the text beside it');
await page.tap(bubble);
assert.deepEqual(await icon(), [['rgb(255, 159, 128)', 'rgb(255, 159, 128)'], ['none', 'rgb(20, 32, 43)']], 'open, it is filled with the colour of the taps');
await page.addStyleTag({ content: ':root { --bubble-star-open: rgb(1, 2, 3); --bubble-star-open-star: rgb(4, 5, 6); --bubble-star-open-line: rgb(7, 8, 9); }' });
assert.deepEqual(await icon(), [['rgb(1, 2, 3)', 'rgb(7, 8, 9)'], ['none', 'rgb(4, 5, 6)']], 'or with the colours a site chooses');
assert.ok(await page.isVisible('.bs-help'), 'the first time, a window says what this is'); assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.bs-help .bs-name .bs-icon > *')).fill), 'rgb(1, 2, 3)', 'with the bubble, filled, beside its name'); await rest(200); await shot('0-help');
await page.tap('.bs-help .bs-save'); assert.equal(await page.isVisible('.bs-help'), false);
assert.ok(await page.isVisible(does('add'))); await shot('1-open');
await page.tap(does('help')); assert.ok(await page.isVisible('.bs-help')); assert.match(await page.getAttribute('.bs-help .bs-actions a', 'href'), /how-to-review/); await page.tap('.bs-help .bs-save');
assert.equal(await page.isVisible(does('export')), false, 'nothing to export yet');

// a comment with nothing in it is not a review: there is nothing to export, now or after a reload
await page.tap(does('add')); assert.equal(await page.isVisible(does('export')), false, 'an empty comment cannot be exported');
await page.keyboard.type('a'); assert.ok(await page.isVisible(does('export')), 'one letter can');
await page.keyboard.press('Backspace'); assert.equal(await page.isVisible(does('export')), false);
await page.reload(); assert.equal(await page.isVisible(does('export')), false); assert.equal(await page.isVisible(does('next')), false, 'the empty one is gone');

// a comment on selected words, then the box
await page.evaluate(() => {
  const p = [...document.querySelectorAll('main > p, main p')].filter(p => p.textContent.length > 120)[2];
  p.scrollIntoView({ block: 'center' });
  const t = document.createTreeWalker(p, NodeFilter.SHOW_TEXT).nextNode(), r = document.createRange();
  r.setStart(t, 0); r.setEnd(t, Math.min(20, t.length)); getSelection().removeAllRanges(); getSelection().addRange(r);
});
await rest(100);
assert.equal(await page.textContent(does('add')), 'Comment ✓');
await page.tap(does('add')); await page.keyboard.type('Clearer words here.'); await rest(1500); await shot('2-comment');
const sheet = await box('.bs-panel'), mark = await box('mark.bs-current >> nth=0');
assert.ok(sheet.y >= 0 && sheet.y + sheet.height < 664, 'the box is in sight');
assert.ok(mark.y >= sheet.y + sheet.height && mark.y < 664, 'the words are in sight under it');
const drag = async (from, dx, dy) => { await page.mouse.move(from.x, from.y); await page.mouse.down(); await page.mouse.move(from.x + dx / 2, from.y + dy / 2); await page.mouse.move(from.x + dx, from.y + dy); await page.mouse.up(); await rest(50); };
await drag({ x: sheet.x + 150, y: sheet.y + 20 }, 0, 200);
assert.ok(Math.abs((await box('.bs-panel')).y - sheet.y - 200) < 4, 'the box moved');
await page.tap('.bs-head [data-do="done"]');
assert.equal(await page.textContent(does('next')), '1');

// the bar, moved and remembered; a drag is not a press
const before = await box('.bs-bar');
await drag({ x: before.x + 20, y: before.y + 20 }, 0, -300);
assert.ok(Math.abs((await box('.bs-bar')).y - before.y + 300) < 4 && await page.isVisible(does('add')), 'the bar moved and is still open');
await rest(500); await page.reload();
assert.ok(Math.abs((await box('.bs-bar')).y - before.y + 300) < 30, 'it is where it was left');
assert.equal(await page.locator(does('mode')).count(), 0, 'one button is enough'); await page.tap(bubble); assert.equal(await page.isVisible('.bs-bar'), false, 'closed, nothing is left'); await shot('3-closed');
await rest(500); await page.reload(); assert.equal(await page.isVisible('.bs-bar'), false, 'nor on the next visit');
await page.evaluate(() => scrollTo(0, 2000)); await page.tap(bubble); assert.ok(await page.isVisible(does('add')), 'the pencil is in sight far down the page');

// a comment that an older revision left behind, never copied
await page.evaluate(() => {
  const key = Object.keys(localStorage).find(k => k.startsWith('bubble-star:'));
  localStorage.setItem(key.replace(/@v.*/, '@v0'), JSON.stringify([{ id: 'old', at: '2026-01-01T00:00:00Z', quote: '', prefix: '', suffix: '', section: { title: '', id: '' }, text: 'Left behind.' }]));
});

// Talk
const link = 'main p a >> nth=0', h2 = 'main h2 >> nth=1';
await page.tap(does('talk')); await rest(100);
await hear('I like the top'); await rest(1500);
await page.evaluate(() => document.querySelectorAll('main h2')[1].scrollIntoView()); await rest(2300);
await hear('I like the top but this title'); await rest(200);
await page.tap(h2, { position: { x: 60, y: 14 } }); await rest(1400);
await hear('I like the top but this title is long'); await shot('4-talking');
await page.tap(h2, { position: { x: 200, y: 14 } }); assert.equal(await page.locator('.bs-dot').count(), 2);
const second = await box('.bs-dot >> nth=1'); await page.touchscreen.tap(second.x + 22, second.y + 22);
assert.equal(await page.locator('.bs-dot').count(), 1, 'a tap on its square takes a tap back');
const p2 = await box('main h2 >> nth=1 >> xpath=following::p[1]'); await page.touchscreen.tap(p2.x + 60, p2.y + 12);   // the next is 2 again
assert.equal(await page.textContent('.bs-dot >> nth=1'), '2');
const told = () => page.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.startsWith('bubble-star-talks:')))).at(-1).text);
const was = await told(); await drag({ x: p2.x + 60, y: p2.y + 12 }, 90, 27); await shot('4-dragged');
assert.equal(await page.locator('.bs-dot').count(), 2); assert.notEqual(await told(), was, 'a dragged square is about other words');
const moved = await box('.bs-dot >> nth=1'); await page.touchscreen.tap(moved.x + 22, moved.y + 22);
assert.equal(await page.locator('.bs-dot').count(), 1);
await page.tap('.tool'); await page.tap('.tool');
assert.equal(await page.locator('.bs-dot').count(), 1, 'the buttons of the header are not noted');
await hear('I like the top, but this title is long.', true);
await page.evaluate(() => window.voices.at(-1).onend()); await rest(300);
assert.equal(await page.evaluate(() => window.voices.length), 2, 'it listens again after it stopped');
assert.equal(await page.evaluate(() => window.voices.at(-1).lang), 'en-US');
await hear('e adesso premo questo'); await page.locator(link).scrollIntoViewIfNeeded(); await page.tap(link); await rest(1500);
await hear('mi piace'); await rest(100); await hear('mi piace molto'); await rest(100);
assert.equal(page.url(), url, 'the link was not followed');
await page.tap(does('talk')); await rest(300);
assert.equal(await page.isVisible('dialog'), false, 'nothing opens');
assert.equal(await page.isVisible(does('clear')), false, 'nothing to clear before it is copied');
await page.tap(does('export')); await rest(100); await shot('5-copied');
assert.equal(await page.textContent(does('export')), 'Copied ✓'); assert.equal(await page.isVisible('dialog'), false);
const out = await text();
assert.match(out, /format: bubble-star\/1/); assert.match(out, /comments: 2\ntalks: 1/);
assert.match(out, /but this title \[tap 1\] is long\./); assert.match(out, /tap 1, at 0:\d\d: the words “.*⟦/);
assert.match(out, /e adesso premo questo[\s\S]*\[tap 2\]/); assert.match(out, /mi piace molto/); assert.match(out, /tap 2.*the link/);
assert.match(out, /From page revision 0\.\n\nLeft behind\./);
await page.tap(does('export')); await rest(100);
assert.match(await text(), /comments: 1\ntalks: 1/, 'what an older revision left is copied once');
await page.tap(does('clear')); assert.equal(await page.textContent(does('clear')), 'Clear all?'); await shot('6-clear');
await page.tap(does('clear')); assert.equal(await page.isVisible(does('export')), false); assert.equal(await page.isVisible('mark.bs-mark'), false);
assert.equal(await page.evaluate(() => Object.keys(localStorage).filter(k => /@v/.test(k)).length), 0, 'the page is empty');

// no room left in the browser: the button that says export does, with a talk alone too, and then the count is back
await page.evaluate(() => { window.setItem = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new Error('full'); }; });
await page.tap(does('talk')); await rest(60); await hear('no room for this', true); await page.tap(does('talk')); await rest(150);
assert.equal(await page.textContent(does('next')), 'Storage full: export'); await shot('6-full');
await page.tap(does('next')); await rest(100); assert.match(await text(), /no room for this/);
assert.equal(await page.isVisible('.bs-panel'), false, 'nothing opens'); assert.ok(await page.isVisible(does('clear')));
await page.tap(does('add')); await page.keyboard.type('Nor for this.'); await page.tap('.bs-head [data-do="done"]');
await page.tap(does('next')); await rest(100); assert.match(await text(), /Nor for this/); assert.equal(await page.textContent(does('next')), '2', 'copied: the count is back');
await page.evaluate(() => { Storage.prototype.setItem = window.setItem; }); await page.tap(does('clear')); await page.tap(does('clear'));

const spot = async i => { const b = await page.locator('main p').nth(i).boundingBox(); await page.touchscreen.tap(b.x + 40, b.y + 8); await rest(60); };
// a talk is counted too, and opens after the comments: to read, not to change, and to delete alone, also after a reload
await page.tap(does('add')); await page.keyboard.type('Written.'); await page.tap('.bs-head [data-do="done"]');
await page.tap(does('talk')); await rest(60); await hear('words that I said', true); await rest(1300); await spot(0); await page.tap(does('talk')); await rest(150);
assert.equal(await page.textContent(does('next')), '2'); assert.equal(await page.getAttribute(does('next'), 'aria-label'), '1 comment and 1 talk: open the first');
await page.tap(does('next')); assert.equal(await page.textContent('.bs-note'), 'Written.');
await page.tap('.bs-head [data-do="next"]'); await shot('6-talk'); assert.match(await page.textContent('.bs-note'), /words that I said/); assert.match(await page.textContent('.bs-whole'), /^talk, 0:0\d/);
assert.equal(await page.evaluate(() => document.querySelector('.bs-note').isContentEditable), false); assert.equal(await page.textContent('.bs-which'), '2 of 2');
await page.tap('.bs-head [data-do="next"]'); assert.equal(await page.evaluate(() => document.querySelector('.bs-note').isContentEditable), true); assert.equal(await page.textContent('.bs-whole'), 'whole page');
await page.tap('.bs-head [data-do="prev"]'); await page.tap('.bs-head [data-do="delete"]'); await page.tap('.bs-head [data-do="delete"]'); assert.equal(await page.isVisible('.bs-panel'), false);
assert.equal(await page.textContent(does('next')), '1'); assert.equal(await page.locator('.bs-dot').count(), 0, 'its taps go with it');
await page.tap(does('talk')); await rest(60); await hear('another talk', true); await page.tap(does('talk')); await rest(150);
await page.tap(does('export')); await rest(100); assert.match(await text(), /comments: 1\ntalks: 1/); assert.doesNotMatch(await text(), /words that I said/, 'a deleted talk does not come back');
await rest(500); await page.reload(); await rest(200); assert.equal(await page.textContent(does('next')), '2', 'kept, and it shows');
await page.tap(does('next')); await page.tap('.bs-head [data-do="next"]'); await page.tap('.bs-head [data-do="delete"]'); await page.tap('.bs-head [data-do="delete"]');
await page.reload(); await rest(200); assert.equal(await page.textContent(does('next')), '1'); assert.equal(await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('bubble-star-talks:')).length), 0);
await page.tap(does('next')); await page.tap('.bs-head [data-do="delete"]'); await page.tap('.bs-head [data-do="delete"]');

// a browser that lets the page copy nothing
await page.tap(does('add')); await page.keyboard.type('One more.'); await page.tap('.bs-head [data-do="done"]');
await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(); document.execCommand = () => false; });
await page.tap(does('export')); await rest(100);
assert.match(await page.inputValue('.bs-export textarea'), /One more\./, 'the text opens instead'); await page.tap('.bs-export .bs-save');

// refused, and a browser without speech
await page.tap(does('talk')); await rest(60);
await page.evaluate(() => { const v = window.voices.at(-1); v.onerror({ error: 'not-allowed' }); v.onend(); });
assert.match(await page.textContent('.bs-heard'), /refused/); await shot('7-refused');
await page.tap(does('told')); assert.ok(await page.isVisible(does('add')));
// a link that opens the review at a heading: words that come at once belong to that section
const heading = await page.evaluate(() => [...document.querySelectorAll('main h2[id], h2[id]')].at(1).id);
await page.goto(url + '?review#' + heading); await rest(300);
assert.equal(await page.isVisible('.bs-help'), false, 'it opens by itself only once');
assert.ok(await page.isVisible(does('talk')), 'the review is open'); await page.tap(does('talk')); await rest(40);
await hear('at once'); await hear('at once I speak', true); await page.tap(does('talk')); await rest(300);
await page.tap(does('export')); await rest(100);
const placed = (await text()).split('### 1. ')[1]; assert.ok(placed && !placed.startsWith('At the top'), placed);
// talk, stop, and talk again, as often as one likes: one talk, one count, and the squares stay
await page.tap(does('clear')); await page.tap(does('clear'));
const said = () => page.textContent('.bs-heard'), dots = () => page.locator('.bs-dot b').allTextContents();
await page.evaluate(() => scrollTo(0, 0)); await rest(300);
for (let i = 0; i < 4; i++) {
  await page.tap(does('talk')); await rest(60); assert.match(await said(), /Listening/, 'talk ' + (i + 1) + ' listens');
  await hear('this is time ' + (i + 1), true); await rest(1300); await spot(0);
  if (i === 3) { await page.touchscreen.tap(...await page.locator('.bs-dot').last().boundingBox().then(b => [b.x + 22, b.y + 22])); assert.equal((await dots()).length, 3, 'a square of now can be taken back'); }
  else { const b = await page.locator('.bs-dot').last().boundingBox(); await drag({ x: b.x + 22, y: b.y + 22 }, 60 * (i + 1) + 10, 0); }   // out of the way of the next
  await page.tap(does('talk')); await rest(150); assert.equal(await page.textContent(does('talk')), 'Talk');
}
assert.deepEqual(await dots(), ['1', '2', '3']); await shot('8-again');
// no end after Stop: Talk pressed again half a second later goes on (sooner, it is one press that came twice: tests/phone.mjs)
await page.evaluate(() => { window.endless = true; }); await page.tap(does('talk')); await rest(60); await page.tap(does('talk'));
assert.equal(await page.textContent(does('talk')), 'Talk'); await rest(450); await page.tap(does('talk')); await rest(60);
assert.match(await said(), /Listening/); assert.equal(await page.textContent(does('talk')), 'Stop'); await page.evaluate(() => { window.endless = false; });
await page.tap(does('talk')); await rest(150);
// a recogniser that stays silent is replaced once
const count0 = await page.evaluate(() => { window.mute = true; return window.voices.length; }); await page.tap(does('talk')); await rest(200);
await page.evaluate(() => { window.mute = false; }); await rest(4300);
assert.equal(await page.evaluate(() => window.voices.length), count0 + 2); assert.match(await said(), /Listening/);
assert.ok(await page.evaluate(() => window.voices.at(-2).gone), 'the silent one was let go');
await hear('back again', true); await page.tap(does('talk')); await rest(150);
// and when the new one is silent too, the page says so and Talk can be pressed again
await page.evaluate(() => { window.mute = true; }); await page.tap(does('talk')); await rest(8800);
assert.match(await said(), /did not start.*Press Talk/); assert.equal(await page.textContent(does('talk')), 'Talk'); await shot('9-silent');
await page.evaluate(() => { window.mute = false; }); await page.tap(does('talk')); await rest(60); assert.match(await said(), /Listening/);
await page.tap(does('talk')); await rest(150); await page.tap(does('export')); await rest(100);
const again = await text(); assert.match(again, /talks: 1/); assert.match(again, /time 1[\s\S]*\[tap 1\][\s\S]*time 2[\s\S]*\[tap 2\][\s\S]*time 3[\s\S]*\[tap 3\][\s\S]*time 4[\s\S]*back again/, again);
// it starts and hears nothing: a new recogniser is tried, the bar warns, Stop says so, and the next Talk opens the microphone again
await page.tap(does('clear')); await page.tap(does('clear'));
await page.evaluate(() => { window.opened = 0; navigator.mediaDevices.getUserMedia = async () => { window.opened++; return { getTracks: () => [{ stop() {} }] }; }; });
const quiet = await page.evaluate(() => window.voices.length), warns = () => page.locator('.bs-bar.bs-deaf').count();
await page.tap(does('talk')); await rest(4000); assert.equal(await warns(), 0); await spot(0); await rest(1800);
assert.equal(await page.evaluate(() => window.voices.length), quiet + 2, 'a new one'); assert.equal(await warns(), 1); assert.match(await said(), /Trying the microphone again/);
await rest(5000); assert.match(await said(), /No words are coming/); await shot('10-deaf');
await page.tap(does('talk')); await rest(150); assert.match(await said(), /No words were heard/); assert.equal(await warns(), 1);
await page.tap(does('talk')); assert.equal(await warns(), 0); await rest(900); assert.equal(await page.evaluate(() => window.opened), 1);
assert.match(await said(), /Listening/); await hear('now it hears me', true); assert.match(await said(), /now it hears me/);
await page.tap(does('talk')); await rest(150); await page.tap(does('export')); await rest(100);
const deaf = await text(); assert.match(deaf, /\[tap 1\][\s\S]*now it hears me/); assert.match(deaf, /no words had come for 1\d seconds \([^)]*try 1: start, try 2: start\)/, deaf);
assert.match(deaf, /start 1; sound auto and active; /, 'and says which start it was, and what the sound was set to');
assert.deepEqual(await page.evaluate(() => window.sounds), [], 'the settings for sound are never touched');
// a phrase that starts over after a pause, and a last word of the browser that is only about the first one: nothing is lost
await page.tap(does('clear')); await page.tap(does('clear')); await page.tap(does('talk')); await rest(60);
await hear('please remove this'); await hear('please remove this sentence from the page'); await rest(300);
await hear('no the review'); await hear('no the review mode was made elsewhere'); await hear('please remove this sentence from the page', true);
await page.tap(does('talk')); await rest(150); await page.tap(does('talk')); await rest(60);
await hear('first a short one', true); await hear('then something else entirely', true); await page.tap(does('talk')); await rest(150);
await page.tap(does('export')); await rest(100); const whole = await text();
for (const part of ['please remove this sentence from the page', 'no the review mode was made elsewhere', 'first a short one', 'then something else entirely'])
  assert.equal(whole.split(part).length, 2, part + ' is there once: ' + whole);
await page.tap(does('clear')); await page.tap(does('clear'));
await page.tap(does('talk')); await rest(60); await hear('one two three', true); await rest(1300);
for (let i = 0; i < 3; i++) { await page.evaluate(i => scrollTo(0, 100 * i), i); await rest(300); await page.locator('main p').nth(0).evaluate(p => p.scrollIntoView({ block: 'center' })); await rest(300); await spot(0); const b = await page.locator('.bs-dot').last().boundingBox(); await drag({ x: b.x + 22, y: b.y + 22 }, 60 * (i + 1) + 10, 0); }
await page.tap(does('talk')); await rest(150);
// after a reload the count goes on
await rest(500); await page.reload(); await rest(300); await page.tap(does('talk')); await rest(60); await hear('later', true); await page.evaluate(() => scrollTo(0, 0)); await rest(300); await spot(0);
assert.deepEqual(await dots(), ['4']); await page.tap(does('talk')); await rest(150);
const wide = await page.evaluate(() => [...document.querySelectorAll('.bs-bar, .bs-panel')].every(e => e.hidden || e.getBoundingClientRect().right <= innerWidth));
assert.ok(wide); assert.deepEqual(errors, []);
await browser.close(); console.log('bubble: all passed');
