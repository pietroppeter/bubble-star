## The look of the pages, called Stella: the only place with colours and CSS rules. A pale violet paper, a dark ink, violet for links
## and headings, and the yellow of a star for what is marked. Light or dark follows the reader's system.
## Bubble Star itself reads the same colours, through its own variables.
const look = """
@font-face { font-family: Bricolage; src: url(fonts/bricolage-grotesque-latin-wght-normal.woff2); font-weight: 200 800; font-display: swap; }
@font-face { font-family: Atkinson; src: url(fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2); font-weight: 200 800; font-display: swap; }
@font-face { font-family: Atkinson; src: url(fonts/atkinson-hyperlegible-next-latin-wght-italic.woff2); font-weight: 200 800; font-style: italic; font-display: swap; }
@font-face { font-family: AtkinsonMono; src: url(fonts/atkinson-hyperlegible-mono-latin-wght-normal.woff2); font-weight: 200 800; font-display: swap; }
:root { color-scheme: light dark;
  --paper: light-dark(#f5f4fa, #15131f); --ink: light-dark(#201c33, #eceaf5); --violet: light-dark(#5a3da6, #bda8f5); --star: light-dark(#f2b632, #f2c14e);
  --sheet: light-dark(#ffffff, #211e30); --line: color-mix(in srgb, var(--ink) 20%, var(--paper)); --quiet: color-mix(in srgb, var(--ink) 70%, var(--paper));
  --green: light-dark(#2d7a4f, #7fcf9b);
  --bubble-star-paper: var(--sheet); --bubble-star-ink: var(--ink); --bubble-star-accent: var(--star); --bubble-star-tap: var(--violet);
  --bubble-star-open: var(--star); --bubble-star-open-star: #201c33; --bubble-star-open-line: var(--ink);
  --bubble-star-font: Atkinson, system-ui, sans-serif; }
* { box-sizing: border-box; }
html { scroll-padding-top: 64px; -webkit-text-size-adjust: 100%; }
body { margin: 0; background: var(--paper); color: var(--ink); font: 400 18px/1.6 Atkinson, system-ui, sans-serif; overflow-wrap: break-word; }
header, main, footer { padding: 0 max(18px, calc(50vw - 21rem)); }
header { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; gap: 1rem; height: 52px; background: var(--paper); border-bottom: 1px solid var(--line); }
header a, header span { font-family: Bricolage, sans-serif; font-weight: 700; color: var(--ink); text-decoration: none; }
header .part { font-weight: 400; color: var(--quiet); flex: 1; }
header button { width: 44px; height: 44px; margin-right: -10px; padding: 0; display: grid; place-items: center; color: var(--ink); background: none; border: 0; cursor: pointer; }
h1, h2, h3 { font-family: Bricolage, sans-serif; line-height: 1.2; text-wrap: balance; }
h1 { font-size: 2.4rem; margin: 2.2rem 0 .6rem; } h2 { font-size: 1.55rem; margin: 2.6rem 0 .6rem; } h3 { font-size: 1.15rem; margin: 1.8rem 0 .4rem; }
h2 a.here, h3 a.here { margin-left: .4em; color: var(--quiet); text-decoration: none; font-weight: 400; font-size: .8em; } a.here::before { content: "#"; }
a { color: var(--violet); }
.kicker { margin: 2rem 0 -1.6rem; color: var(--quiet); font-size: .92rem; }
.lede { font-size: 1.2rem; line-height: 1.5; }
main .bs-line { color: var(--quiet); }
nav.toc { margin: 1.6rem 0; padding: .8rem 1rem; border-left: 4px solid var(--star); background: var(--sheet); } nav.toc p { margin: 0; font-weight: 700; }
nav.toc ol { margin: .3rem 0 0; padding-left: 1.4rem; }
code { font: .88em AtkinsonMono, ui-monospace, monospace; background: var(--sheet); padding: .1em .25em; }
pre { margin: 1.2rem 0; padding: .9rem 1rem; overflow-x: auto; background: var(--sheet); border: 1px solid var(--line); }
pre > code { font-size: 13.5px; line-height: 1.55; padding: 0; background: none; }
blockquote { margin: 1.2rem 0; padding-left: 1rem; border-left: 4px solid var(--line); }
.table { overflow-x: auto; } table { border-collapse: collapse; font-size: .95rem; } th, td { text-align: left; vertical-align: top; padding: .45rem .6rem .45rem 0; border-bottom: 1px solid var(--line); }
td code { white-space: nowrap; font-size: .8em; }
.note { margin: 1.4rem 0; padding: .8rem 1rem; background: color-mix(in srgb, var(--star) 16%, var(--paper)); border: 1px solid var(--star); } .note p:first-child, .note ul:first-child { margin-top: 0; } .note p:last-child, .note ul:last-child { margin-bottom: 0; }
.state { font-weight: 700; } .state.done { color: var(--green); } .state.started { color: var(--violet); } .state.planned { color: var(--quiet); font-weight: 400; }
details { margin: 1rem 0; } summary { cursor: pointer; }
#kept { margin: 1.6rem 0; -webkit-tap-highlight-color: transparent; } #kept h3 { margin: 2rem 0 .3rem; } #kept button { min-height: 44px; padding: .3rem .8rem; font: inherit; font-size: 1rem; color: var(--ink); background: var(--sheet); border: 1px solid var(--line); cursor: pointer; }
.kept-choice { display: flex; } .kept-choice button { flex: 1; } #kept .kept-choice [aria-pressed="true"] { background: var(--ink); color: var(--paper); font-weight: 700; } .kept-choice button + button { border-left: 0; }
.kept-item { margin: .6rem 0 0; padding: .7rem .9rem; background: var(--sheet); border: 1px solid var(--line); } .kept-item:has(:checked) { border-color: var(--violet); box-shadow: inset 4px 0 var(--violet); }
.kept-item label { display: flex; gap: .8rem; cursor: pointer; } .kept-item input { flex: none; width: 22px; height: 22px; margin: .2rem 0 0; accent-color: var(--violet); } .kept-words { min-width: 0; }
.kept-words q { display: block; padding-left: .6rem; border-left: 3px solid var(--star); color: var(--quiet); font-size: .95rem; line-height: 1.45; quotes: none; } .kept-words p { margin: .25rem 0 0; white-space: pre-line; line-height: 1.45; } .kept-words img { display: block; max-width: 100%; max-height: 9rem; margin-top: .5rem; border: 1px solid var(--line); }
#kept .kept-about { margin: .4rem 0 0; color: var(--quiet); font-size: .88rem; line-height: 1.4; } .kept-about b { font-weight: 400; } .kept-about b.waiting { color: var(--violet); font-weight: 700; } .kept-item .kept-about { padding-left: calc(22px + .8rem); }
.kept-bar { position: sticky; bottom: 0; z-index: 5; display: flex; align-items: center; gap: .6rem; margin-top: 1.2rem; padding: .6rem .8rem; background: var(--sheet); border: 1px solid var(--ink); } .kept-bar span { flex: 1; }
.kept-bar[hidden], .kept-choice[hidden], #kept textarea[hidden] { display: none; } #kept .kept-copy { background: var(--violet); border-color: var(--violet); color: var(--paper); font-weight: 700; } #kept .kept-delete { color: var(--violet); } #kept textarea { width: 100%; height: 9rem; }
footer { margin-top: 4rem; padding-top: 1.2rem; padding-bottom: 5rem; border-top: 1px solid var(--line); color: var(--quiet); font-size: .92rem; }
.hljs-keyword, .hljs-operator { color: var(--violet); } .hljs-string, .hljs-char { color: var(--green); } .hljs-comment { color: var(--quiet); font-style: italic; }
.hljs-built_in, .hljs-title, .hljs-number, .hljs-literal, .hljs-type { color: light-dark(#8a4b08, #f0b87a); }
"""
proc siteCss*(): string = look
