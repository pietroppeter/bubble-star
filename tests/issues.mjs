// Tries the comments of others, on tests/plain.html with a data-issues: GitHub's answer is given here, made from reviews as Export writes them and as
// pan-pan sends them. What is marked, what the box shows, who is let in, and that the reader's own comments are left alone.
//   node tests/issues.mjs [FOLDER FOR PICTURES]
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [shots] = process.argv.slice(2), here = path.dirname(fileURLToPath(import.meta.url)), errors = [];
const browser = await chromium.launch(), does = what => `.bs-bar [data-do="${what}"]`;
const review = (source, ...parts) => `# Review of “A plain page”, page revision 3\n\n\`\`\`yaml\nformat: bubble-star/1\ntitle: "A plain page"\npage: "https://a.page/"\nsource: "${source}"\nversion: "3"\ncomments: ${parts.length}\ntalks: 0\n\`\`\`\n\n` + parts.map((p, i) => p.startsWith('## ') ? p : `## ${i + 1}. ${p}`).join('\n\n') + '\n';
const on = (quote, before, after, text, more = '') => `In “The first section” (#first)\n\n> ${quote}\n\nAround it: “…${before}⟦${quote}⟧${after}…”\n\n${more}${text}`;
const issue = (number, body, more) => ({ number, body, author_association: 'OWNER', user: { login: 'author' }, labels: [], comments: 0, ...more });
const all = [
  issue(1, review('docs/x.nim', on('paragraph', 'A second ', ', long enough', 'Which one?\n\nIt has <b>two</b> parts.'), 'On the whole page\n\nA good page.')),
  // through pan-pan, from a form: its line first, line ends of a form, and an invisible space after the @
  issue(2, '@reader sent this review through [pan-pan](https://github.com/pietroppeter/panpan).\n\n---\n\n' + review('docs/x.nim',
    on('section Words under', 'The first ', ' the first section', 'Over two blocks, ask @\u200bsomebody.'), on('words that went', 'a ', ' b', 'Gone.', '(Not found on the page any more.)\n\n'),
    '## Talk 1, 2027-01-01 10:00 UTC, 0:12 long\n\n### In “The first section”\n\nI say this.').replaceAll('\n', '\r\n'), { comments: 2, labels: [{ name: 'on-page' }] }),
  issue(3, review('docs/other.nim', 'On the whole page\n\nAbout another page.')),
  issue(4, review('docs/x.nim', 'On the whole page\n\nFrom a stranger.'), { author_association: 'NONE', user: { login: 'stranger' } }),
  issue(5, review('docs/x.nim', 'On the whole page\n\nFrom a stranger, let in.'), { author_association: 'NONE', user: { login: 'guest' }, labels: [{ name: 'on-page' }] }),
  issue(6, review('docs/x.nim', 'On the whole page\n\nA pull request.'), { pull_request: {} }), issue(9, '@stranger sent this review through [pan-pan](x).\n\n---\n\n' + review('docs/x.nim', 'On the whole page\n\nNot let in yet.')),
  issue(7, 'Something else is broken.'), issue(8, null)];

async function visit(settings, answer, colorScheme) {
  const context = await browser.newContext({ ...devices['iPhone 13'], colorScheme }), asked = [];
  await context.addInitScript(() => localStorage.setItem('bubble-star-explained', '1'));
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.host !== 'a.page') { if (url.host === 'pan.page') return route.fulfill({ contentType: 'text/html', body: '' }); asked.push(url.href); return route.fulfill({ status: answer ? 200 : 403, json: answer || {}, headers: { 'access-control-allow-origin': '*' } }); }
    if (url.pathname.endsWith('.js')) return route.fulfill({ contentType: 'text/javascript', body: readFileSync(here + '/../bubble-star.js', 'utf8') });
    route.fulfill({ contentType: 'text/html', body: readFileSync(here + '/plain.html', 'utf8').replace(/<script src="[^"]*"/, m => m + settings) });
  });
  const page = await context.newPage(); page.on('pageerror', e => errors.push(e.message));
  await page.goto('https://a.page/');
  return { page, asked, context };
}
const settings = ' data-source="docs/x.nim" data-issues="someone/pages" data-send="https://pan.page/send/x/"';
const { page, asked, context } = await visit(settings, all);
assert.deepEqual(asked, [], 'nothing is asked while the page is only read');
await page.tap('.bs-bubble'); await page.waitForSelector(does('theirs'));
assert.deepEqual(asked, ['https://api.github.com/repos/someone/pages/issues?state=open&per_page=100']);
assert.equal(await page.textContent(does('theirs')), '6 comments in open issues');
assert.equal(await page.isVisible('.bs-count'), false, 'they are not the reader\'s own'); assert.equal(await page.isVisible(does('export')), false);
const marked = id => page.$$eval(`mark.bs-theirs[data-id="${id}"]`, all => all.map(m => m.textContent));
assert.deepEqual(await marked('i1-0'), ['paragraph']); assert.ok(await page.$eval('mark[data-id="i1-0"]', m => m.parentNode.textContent.startsWith('A second')), 'the right one of two');
assert.deepEqual(await marked('i2-0'), ['section', 'Words under'], 'words that cross two blocks');
const box = () => page.evaluate(() => ({ text: document.querySelector('.bs-note').textContent, who: document.querySelector('.bs-whole').textContent, which: document.querySelector('.bs-which').textContent,
  link: document.querySelector('.bs-issue').textContent, href: document.querySelector('.bs-issue').href, edit: document.querySelector('.bs-note').contentEditable, bold: !!document.querySelector('.bs-note b') }));
if (shots) await page.screenshot({ path: path.join(shots, 'issues-bar.png') });
await page.tap('mark[data-id="i1-0"]');
assert.deepEqual(await box(), { text: 'Which one?\n\nIt has <b>two</b> parts.', who: '@author', which: '1 of 6', link: 'Issue 1', href: 'https://github.com/someone/pages/issues/1', edit: 'false', bold: false });
assert.equal(await page.isVisible('.bs-danger'), false, 'nobody deletes another\'s comment');
if (shots) { await page.waitForTimeout(500); await page.screenshot({ path: path.join(shots, 'issues-box.png') }); }
const next = () => page.tap('.bs-head [data-do="next"]');
await next(); assert.equal((await box()).text, 'On the whole page\n\nA good page.');
await next(); let b = await box(); assert.equal(b.text, 'Over two blocks, ask @somebody.'); assert.equal(b.who, '@reader'); assert.equal(b.link, 'Issue 2, 2 answers');
await next(); assert.equal((await box()).text, 'In “The first section”, on words that are no longer here: “words that went”\n\nGone.');
await next(); assert.equal((await box()).text, 'Talk\n\nIn “The first section”\n\nI say this.');
await next(); b = await box(); assert.equal(b.text, 'On the whole page\n\nFrom a stranger, let in.'); assert.equal(b.who, '@guest');
await next(); assert.equal((await box()).which, '1 of 6');
// beside a comment of the reader's own
await page.tap('.bs-head [data-do="done"]'); await page.tap(does('add')); await page.keyboard.insertText('Mine.');
b = await box(); assert.equal(b.which, '1 of 1'); assert.equal(b.edit, 'true'); assert.equal(await page.isVisible('.bs-issue'), false); assert.equal(await page.isVisible('.bs-danger'), true);
await page.tap('mark[data-id="i1-0"]'); assert.equal((await box()).link, 'Issue 1'); await page.tap('.bs-head [data-do="done"]');
assert.equal(await page.textContent('.bs-count'), '1'); await page.tap('.bs-count'); assert.equal((await box()).text, 'Mine.'); await page.tap('.bs-head [data-do="done"]');
if (shots) await page.screenshot({ path: path.join(shots, 'issues-both.png') });
assert.ok(!JSON.stringify(await page.evaluate(() => ({ ...localStorage }))).includes('Which one'), 'nothing of theirs is kept among the reader\'s');
await page.reload(); await page.waitForSelector(does('theirs')); assert.equal(asked.length, 1, 'the next page within a minute asks nothing');
// a review that was sent a moment ago: it is there when the reader comes back from the tab of Send, and after a minute without Send
const back = () => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))), says = text => page.waitForFunction(t => document.querySelector('.bs-issues').textContent === t, text, { timeout: 3000 });
await back(); await page.waitForTimeout(100); assert.equal(asked.length, 1, 'coming back within a minute asks nothing');
all.push(issue(10, review('docs/x.nim', 'On the whole page\n\nSent just now.\n\nScreenshots: a.jpg, b.jpg\n\n![a.jpg](https://pan.pan/pictures/1.jpg)\n\n![b.jpg](https://pan.pan/pictures/2.jpg)')));
const there = context.waitForEvent('page'); await page.tap(does('send')); await (await there).close(); await back(); await says('7 comments in open issues');
await page.tap(does('theirs')); await page.tap('.bs-head [data-do="prev"]'); assert.equal((await box()).text, 'On the whole page\n\nSent just now.\n\nScreenshots: a.jpg, b.jpg', 'a picture\'s address is not shown'); await page.tap('.bs-head [data-do="done"]');
all.push(issue(11, review('docs/x.nim', 'On the whole page\n\nSent from another computer.')));
await page.evaluate(() => { const k = 'bubble-star-issues:someone/pages', v = JSON.parse(sessionStorage.getItem(k)); v.at -= 61000; sessionStorage.setItem(k, JSON.stringify(v)); });
await page.reload(); await says('8 comments in open issues');
await page.tap(does('mode')); assert.equal(await page.locator('mark').count(), 0, 'a closed review leaves no marks');
await context.close();

const refused = await visit(settings, null); await refused.page.tap('.bs-bubble'); await refused.page.waitForTimeout(300);
assert.equal(refused.asked.length, 1); assert.equal(await refused.page.isVisible(does('theirs')), false, 'GitHub refuses: nothing is shown'); await refused.context.close();
const without = await visit('', all); await without.page.tap('.bs-bubble'); await without.page.waitForTimeout(300);
assert.deepEqual(without.asked, [], 'a page that names no repository asks nothing');
assert.deepEqual(errors, []);
await browser.close();
console.log('issues: all passed');
