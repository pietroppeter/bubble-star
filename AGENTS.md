# Working on Bubble Star

Notes for coding agents, and people, that change this repository. Bubble Star is one JavaScript file that lets a reader comment on any web page, by writing or by talking. This file is also the page *Working rules* of the site.

## The library

- `src/` has five files: `talk.js` (the voice and the taps), `review.js` (the bar, the comments, the export), `issues.js` (the comments of others, read from GitHub), `start.js` (the settings) and `style.css`. `node tools/build.mjs` joins them into `bubble-star.js`, which is committed. Never edit `bubble-star.js` by hand.
- No dependencies, and no syntax that a browser of two years ago cannot read.
- Everything it draws goes in the element `#bubble-star`, and every style rule starts with it. Only the marks on the text are outside.
- Text is chosen, never an element: a comment keeps the words it quotes and a few around them, because the page will be built again.
- The code came from [narry](https://github.com/pietroppeter/narry) (pull request 459, at commit 919c291). narry has no copy of its own any more: its pages load the newest `bubble-star.js` from this repository's site (Pietro, 1 January 2027), so a merge here reaches narry in about ten minutes.
- A change to the export's text is a change of its format: it changes the skill in `skills/bubble-star-review/`, and the number in `format: bubble-star/1` when a reader of the old one would get it wrong.
- What Safari on an iPhone does differently:
  - A tap on plain text gives no `click`, so taps are read from `pointerdown` and `pointerup`.
  - The keyboard pushes fixed elements out of sight. Places are taken from `visualViewport`.
  - The microphone may say that it listens and give no words and no error ([WebKit bug 321436](https://bugs.webkit.org/show_bug.cgi?id=321436)). It happens at every start after a stop, also after a reload (Pietro's iPhone, Safari and Arc, 1 January 2027). So on an iPhone or iPad `talk.js` never closes the microphone between two talks (`HOLD`), and nothing may call `stop()` or `abort()` on a recognizer that has started, except to turn the microphone off.

## Tests

- `npm test` checks that `bubble-star.js` is what `src/` gives, then runs six programs side by side in Chromium at a phone's size: `tests/bubble.mjs` (every button, and a stand-in for the voice), `tests/phone.mjs` (Talk on an iPhone, where the microphone stays on), `tests/plain.mjs` (a page that has only the script tag, with styles that get in the way), `tests/send.mjs` (the button *Send*, with the two addresses answered on this computer), `tests/issues.mjs` (the comments in open issues, with GitHub's answer given by the test) and, once the pages are built, `tests/site.mjs`.
- The tests cannot hear a voice or show an iPhone's keyboard. Say so when a change touches them, and ask Pietro to try it.
- `docs/mic-test.html` is a page to open on an iPhone, not a part of the library: it tries five ways of hearing a reader again after *Stop*, and gives the result as text.
- `docs/talk-test.html` is another one: Bubble Star with no choice of language, and what to say, press and see, to find out whether the browser needs to be told the language.
- Look at the pictures too: `node tests/bubble.mjs FOLDER` writes them. A wrong color passes every test.

## The site

- Pages are [nimib](https://github.com/pietroppeter/nimib) notebooks in `docs/`. `sh tools/setup.sh` gets what they need, and `nim r docs/all.nim` builds them. The HTML is not committed: CI builds it and publishes it.
- A page is Markdown in `nbText` and the blocks of `docs/blocks.nim`. Colors and styles are only in `docs/theme.nim`. `tools/drift.nim` (in CI) finds the others, and `tools/links.nim` finds links that lead nowhere.
- *Use it* and *How a review works* are kept up to date: a change to what a page's author or a reader can do changes them in the same pull request. *How a review works* opens from the **?** on other people's sites, so it speaks of no site in particular.
- American spelling, as in narry: *color*, *neighbor*, *recognize*.
- Write plainly: name things, say the result and then the reason, and use no slogans. Pietro reads on a phone.

## Steps

- The work goes in steps, listed in `docs/data/roadmap.json`. To take one, write your title in `owner` and `started` in `status`. The pull request that finishes it sets `done` and adds its post.
- A step ends with a post in `docs/devlog/`: what was done, why, what was checked and what was not. The first line of the notebook is `## devlog: 31 Dec 2026 | Title | One sentence.` Its name goes in `docs/all.nim`. Somebody who did not do the work reads the post before it is published, and what they could not follow is rewritten.
- A choice that somebody could make another way is a record in `docs/decisions/`, `NNNN-slug.md`. It is `accepted` only when Pietro decided it in his own words. A record is not rewritten: a new one replaces it.
- An idea goes in the same file as the steps, under `ideas`, with who had it and when. Writing it down does not start it.
- A thread merges its own pull request when CI is green. A release waits for Pietro: the version is in `package.json` and `bubble_star.nimble`, and what changed goes in `CHANGELOG.md`.
- A pull request shows pictures of the work, before and after where that helps (Pietro, 31 December 2026). Commit them, link them by that commit, and take them out in the next commit.
- Nothing is sent to another project without Pietro.
