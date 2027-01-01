// Tries Talk as it is on an iPhone, where the microphone is never closed between two talks: a stand-in for the voice that hears nothing
// after any stop, as an iPhone does (docs/mic-test.html).
//   node tests/phone.mjs [FOLDER FOR PICTURES]
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [shots] = process.argv.slice(2), url = 'file://' + path.dirname(fileURLToPath(import.meta.url)) + '/header.html';
const browser = await chromium.launch();
const context = await browser.newContext({ ...devices['iPhone 13'], permissions: ['clipboard-read', 'clipboard-write'] });
const page = await context.newPage(), errors = [];
page.on('pageerror', e => errors.push(e.message));
await context.addInitScript(() => {
  window.voices = []; window.cuts = 0;
  window.SpeechRecognition = window.webkitSpeechRecognition = class extends EventTarget {
    start() { window.voices.push(this); this.res = []; this.deaf = window.cuts > 0; setTimeout(() => { this.dispatchEvent(new Event('start')); this.onstart?.(); }, 20); }
    stop() { window.cuts++; this.gone = true; setTimeout(() => this.onend?.(), 50); }
    abort() { this.stop(); }
    hear(i, transcript, isFinal) { if (this.deaf || this.gone) return; this.res[i] = Object.assign([{ transcript }], { isFinal }); this.onresult({ resultIndex: i, results: this.res }); }
  };
});
const rest = ms => page.waitForTimeout(ms), does = what => `.bs-bar [data-do="${what}"]`;
const shot = async n => { if (shots) await page.screenshot({ path: path.join(shots, n + '.png') }); };
const hear = (i, t, f = false) => page.evaluate(([i, t, f]) => window.voices.at(-1).hear(i, t, f), [i, t, f]);
const said = () => page.textContent('.bs-heard'), cuts = () => page.evaluate(() => window.cuts), voices = () => page.evaluate(() => window.voices.length);
const speak = '.bs-bar [data-do="speak"]', talk = async () => { await page.tap(does('talk')); if (await page.isVisible(speak)) await page.tap(speak + '[lang="en-US"]'); await rest(80); }, stop = async () => { await page.tap(does('talk')); await rest(1350); };
const text = async () => { await page.tap(does('export')); await rest(100); return page.evaluate(() => navigator.clipboard.readText()); };

await page.goto(url); await page.tap('[data-bubble-star]'); await rest(100);
if (await page.isVisible('.bs-help')) await page.tap('.bs-help .bs-save');
// the language is asked by Talk, before the microphone opens, and not again while it is open
assert.equal(await page.isVisible(does('language')), false, 'no language beside Talk');
await page.tap(does('talk')); assert.match(await said(), /Which language/); assert.deepEqual(await page.locator(speak).allTextContents(), ['English', 'Italiano']); await shot('p1-language');
assert.equal(await voices(), 0, 'nothing listens yet'); await rest(450); assert.equal(await page.textContent(does('talk')), 'Cancel'); await page.tap(does('talk'));
assert.equal(await page.textContent(does('talk')), 'Talk'); assert.ok(await page.isVisible(does('add'))); assert.equal(await page.isVisible(speak), false); assert.equal(await voices(), 0);
await page.evaluate(() => { const b = document.querySelector('.bs-bar [data-do="talk"]'); b.click(); b.click(); }); assert.match(await said(), /Which language/, 'a double press does not cancel');
await page.tap('[data-bubble-star]'); await page.tap('[data-bubble-star]'); assert.equal(await page.isVisible(speak), false, 'closing the review forgets the question');
await shot('p1-before');
await talk(); assert.match(await said(), /Listening/); assert.equal(await page.isVisible(does('language')), false); assert.equal(await page.evaluate(() => window.voices[0].lang), 'en-US');
await hear(0, 'the first talk'); await page.tap(does('talk')); await rest(300); await hear(0, 'the first talk ends'); await rest(1100);   // words on their way at Stop
// the pause says what it is, and hides no button
assert.match(await said(), /^Paused\. What you said is kept/); assert.ok(await page.isVisible('.bs-heard')); await shot('p2-pause');
for (const b of ['talk', 'add', 'export']) assert.ok(await page.isVisible(does(b)), b);
assert.equal(await page.isVisible(does('told')), false); assert.equal(await page.textContent(does('talk')), 'Talk');
// what is said in the pause is thrown away, and so is the part of a phrase that began in it
await hear(0, 'the first talk ends and a secret'); await hear(1, 'another secret', true); await hear(2, 'quiet');
await talk(); assert.equal(await page.textContent(does('talk')), 'Pause'); await hear(2, 'quiet the second talk'); await hear(2, 'quiet the second talk works', true); await hear(3, 'on and on', true);
assert.match(await said(), /on and on/);
await stop();
await talk(); await hear(4, 'a third one', true); await stop();
assert.equal(await cuts(), 0, 'the microphone was never closed'); assert.equal(await voices(), 1);
const out = await text();
assert.match(out, /the first talk ends the second talk works on and on a third one/, out); assert.doesNotMatch(out, /secret|quiet/); assert.match(out, /talks: 1/);
// the wait for the first words of a talk does not go on into the next one
await talk(); await hear(5, 'a short one', true); await rest(1900); await stop(); await talk(); await rest(2200);
assert.match(await said(), /Listening/, 'two seconds of silence are no reason to warn'); await hear(5, 'a short one'); await stop();
// one press that comes twice is one press; a second one a little later goes on at once, and the bar says so
await talk(); await hear(5, 'once more', true); await page.evaluate(() => { const b = document.querySelector('.bs-bar [data-do="talk"]'); b.click(); b.click(); }); await rest(1400);
assert.match(await said(), /^Paused/); assert.equal(await page.textContent(does('talk')), 'Talk');
await talk(); await page.tap(does('talk')); await rest(600); await page.tap(does('talk')); await rest(100);
assert.equal(await page.textContent(does('talk')), 'Pause'); assert.match(await said(), /Listening/); assert.equal(await page.isVisible(does('told')), false); await stop();
// words selected before Talk are the first thing pointed at
await page.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('p')); getSelection().removeAllRanges(); getSelection().addRange(r); }); await rest(100);
await talk(); await hear(6, 'about this', true); await stop(); assert.match(await text(), /tap \d+, at [\d:]+: selected “It says which/);
// Clear begins a new talk with the same microphone
await page.tap(does('clear')); await page.tap(does('clear')); assert.doesNotMatch(await said(), /is kept/, 'nothing is kept after Clear');
await talk(); await stop(); assert.match(await said(), /^Paused\. Closing/, 'nothing was said'); await talk(); await hear(7, 'after clear', true); await stop();
assert.equal(await voices(), 1); const clean = await text(); assert.match(clean, /after clear/); assert.doesNotMatch(clean, /third/);
// a talk deleted in its pause is gone: the next is a new one, with the same microphone
await page.tap(does('next')); await page.tap('.bs-head [data-do="delete"]'); assert.match(await said(), /^Paused\. Closing/); assert.equal(await page.isVisible(does('export')), false);
await talk(); await hear(7, 'after the deleted one', true); await stop(); assert.equal(await voices(), 1); const fresh = await text(); assert.match(fresh, /talks: 1/); assert.doesNotMatch(fresh, /after clear/);
// a reader who is silent at first does not lose the microphone
await talk(); await rest(5600); assert.match(await said(), /No words yet/); assert.equal(await cuts(), 0); await hear(8, 'now I speak', true); assert.match(await said(), /now I speak/); await stop();
// closing the review turns it off, and the next talk, if it hears nothing, says what to do
await page.tap('[data-bubble-star]'); await rest(100); assert.equal(await cuts(), 1); await page.tap('[data-bubble-star]'); await rest(100);
assert.equal(await page.isVisible('.bs-heard'), false, 'no pause without a microphone');
await talk(); assert.match(await said(), /may not hear you/, 'said before the reader speaks'); await hear(0, 'lost'); await rest(5300); assert.match(await said(), /Close the browser/); await shot('p4-lost');
// closing the review turns it off, also in the middle of a talk
await page.tap('[data-bubble-star]'); await rest(100); assert.equal(await page.evaluate(() => window.voices.every(v => v.gone)), true);
// a pause of five minutes turns it off, and the bar says so
await page.clock.install(); await page.reload(); await page.clock.runFor(200);
if (!await page.isVisible('.bs-bar')) await page.tap('[data-bubble-star]');
await page.tap(does('talk')); await page.tap(speak + '[lang="it-IT"]'); await page.clock.runFor(100); assert.equal(await page.evaluate(() => window.voices.at(-1).lang), 'it-IT'); await hear(0, 'before a long pause', true); await page.tap(does('talk')); await page.clock.runFor(1500);
assert.match(await said(), /^Paused/); await page.clock.runFor(5 * 60 * 1000); assert.equal(await cuts(), 1);
assert.match(await said(), /went off after five minutes/); await shot('p5-late'); await page.tap(does('told')); assert.equal(await page.isVisible('.bs-heard'), false);
// words selected before Talk wait for the answer too, and the language used last comes first
await page.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelectorAll('main p')[3]); getSelection().removeAllRanges(); getSelection().addRange(r); }); await page.clock.runFor(100);
await page.tap(does('talk')); assert.deepEqual(await page.locator(speak).allTextContents(), ['Italiano', 'English']); await page.clock.runFor(1000);
await page.evaluate(() => getSelection().removeAllRanges()); await page.clock.runFor(1000); await page.locator(speak).first().tap(); await page.clock.runFor(100);
await page.clock.runFor(200); await page.tap(does('talk')); await page.clock.runFor(1500);
await page.tap(does('export')); await page.clock.runFor(100); assert.match(await page.evaluate(() => navigator.clipboard.readText()), /selected “/);
assert.deepEqual(errors, []);
await browser.close(); console.log('phone: all passed');
