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
const talk = async () => { await page.tap(does('talk')); await rest(80); }, stop = async () => { await page.tap(does('talk')); await rest(1350); };
const text = async () => { await page.tap(does('export')); await rest(100); return page.evaluate(() => navigator.clipboard.readText()); };

await page.goto(url); await page.tap('[data-bubble-star]'); await rest(100);
if (await page.isVisible('.bs-help')) await page.tap('.bs-help .bs-save');
assert.equal(await page.textContent(does('language')), 'EN'); await page.tap(does('language')); assert.equal(await page.textContent(does('language')), 'IT'); await page.tap(does('language'));
await shot('p1-before');
await talk(); assert.match(await said(), /Listening/); assert.equal(await page.isVisible(does('language')), false, 'the language is chosen before');
await hear(0, 'the first talk'); await page.tap(does('talk')); await rest(300); await hear(0, 'the first talk ends'); await rest(1100);   // words on their way at Stop
assert.match(await said(), /microphone stays on/); await shot('p2-pause');
await page.tap(does('told')); assert.ok(await page.isVisible(does('mic'))); await shot('p3-mic-on');
// what is said in the pause is thrown away, and so is the part of a phrase that began in it
await hear(0, 'the first talk ends and a secret'); await hear(1, 'another secret', true); await hear(2, 'quiet');
await talk(); await hear(2, 'quiet the second talk'); await hear(2, 'quiet the second talk works', true); await hear(3, 'on and on', true);
assert.match(await said(), /on and on/);
await stop(); assert.equal(await page.isVisible(does('told')), false, 'the reason is said once');
await talk(); await hear(4, 'a third one', true); await stop();
assert.equal(await cuts(), 0, 'the microphone was never closed'); assert.equal(await voices(), 1);
const out = await text();
assert.match(out, /the first talk ends the second talk works on and on a third one/, out); assert.doesNotMatch(out, /secret|quiet/); assert.match(out, /talks: 1/);
// Clear begins a new talk with the same microphone
await page.tap(does('clear')); await page.tap(does('clear')); await talk(); await hear(5, 'after clear', true); await stop();
assert.equal(await voices(), 1); const clean = await text(); assert.match(clean, /after clear/); assert.doesNotMatch(clean, /third/);
// a reader who is silent at first does not lose the microphone
await talk(); await rest(5600); assert.match(await said(), /No words yet/); assert.equal(await cuts(), 0); await hear(6, 'now I speak', true); assert.match(await said(), /now I speak/); await stop();
// Mic on turns it off, and the next talk, if it hears nothing, says what to do
await page.tap(does('mic')); assert.equal(await cuts(), 1); assert.equal(await page.isVisible(does('mic')), false);
await talk(); await hear(0, 'lost'); await rest(5300); assert.match(await said(), /Close the browser/); await shot('p4-lost');
// closing the review turns it off, also in the middle of a talk
await page.tap('[data-bubble-star]'); await rest(100); assert.equal(await page.evaluate(() => window.voices.every(v => v.gone)), true);
assert.deepEqual(errors, []);
await browser.close(); console.log('phone: all passed');
