// Joins the files of src/ into bubble-star.js, the one file a page loads.
//   node tools/build.mjs           writes it
//   node tools/build.mjs --check   fails when the committed one is not what src/ gives
import { readFileSync, writeFileSync } from 'node:fs';
const at = new URL('..', import.meta.url), read = f => readFileSync(new URL(f, at), 'utf8');
const { version } = JSON.parse(read('package.json'));
const style = read('src/style.css').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '\n').replace(/\n+/g, '\n').trim();
const made = `// Bubble Star ${version}: comment on any web page, by writing or by talking, and copy the review as Markdown.
// https://github.com/pietroppeter/bubble-star · MIT License, Copyright (c) 2026 Pietro Peterlongo
// Made from src/ by tools/build.mjs: change it there.
(function () {
'use strict';
var VERSION = ${JSON.stringify(version)};
var BUILD = { commit: '', at: '' };   // filled in the copy that the site publishes (docs/all.nim)
var STYLE = ${JSON.stringify(style).replaceAll('\\n', '\\n\\\n')};

${['talk', 'issues', 'review', 'start'].map(f => read(`src/${f}.js`)).join('\n')}})();
`;
const nim = read('bubble_star.nimble').match(/^version\s*=\s*"(.*)"/m)[1];
if (nim !== version) { console.error(`ERROR bubble_star.nimble says ${nim}, package.json ${version}`); process.exit(1); }
if (!process.argv.includes('--check')) writeFileSync(new URL('bubble-star.js', at), made);
else if (read('bubble-star.js') !== made) { console.error('ERROR bubble-star.js is not what src/ gives: run node tools/build.mjs'); process.exit(1); }
console.log(`bubble-star.js ${version}: ${Math.round(Buffer.byteLength(made) / 1024)} KB`);
