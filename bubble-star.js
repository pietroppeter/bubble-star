// Bubble Star 0.1.0: comment on any web page, by writing or by talking, and copy the review as Markdown.
// https://github.com/pietroppeter/bubble-star · MIT License, Copyright (c) 2026 Pietro Peterlongo
// Made from src/ by tools/build.mjs: change it there.
(function () {
'use strict';
var VERSION = "0.1.0";
var BUILD = { commit: '', at: '' };   // filled in the copy that the site publishes (docs/all.nim)
var STYLE = "#bubble-star, mark.bs-mark {\n\
--bs-paper: var(--bubble-star-paper, #fffdf8); --bs-ink: var(--bubble-star-ink, #1f1f1f); --bs-accent: var(--bubble-star-accent, #f2b632);\n\
--bs-tap: var(--bubble-star-tap, #a0309a); --bs-warning: var(--bubble-star-warning, #d9a91e);\n\
--bs-font: var(--bubble-star-font, system-ui, sans-serif); --bs-mono: ui-monospace, monospace;\n\
--bs-line: color-mix(in srgb, var(--bs-ink) 25%, var(--bs-paper)); --bs-muted: color-mix(in srgb, var(--bs-ink) 65%, var(--bs-paper)); }\n\
#bubble-star { all: initial; position: absolute; z-index: 2147483000; left: 0; top: 0; width: 0; height: 0; color: var(--bs-ink); font: 400 16px/1.45 var(--bs-font); }\n\
#bubble-star :not(svg, svg *) { all: revert; box-sizing: border-box; }\n\
#bubble-star [contenteditable=\"true\"] { -webkit-user-modify: read-write; }   \n\
#bubble-star :not(svg *)[hidden] { display: none !important; }\n\
#bubble-star .bs-bubble { position: fixed; z-index: 45; display: flex; align-items: center; justify-content: center; width: 48px; height: 48px; padding: 0;\n\
color: var(--bs-ink); background: var(--bs-paper); border: 1px solid var(--bs-ink); cursor: pointer; touch-action: none; }\n\
.bs-line { font-size: .92rem; }\n\
[data-bubble-star], #bubble-star { -webkit-tap-highlight-color: transparent; }   \n\
:is([data-bubble-star][aria-pressed=\"true\"], #bubble-star .bs-name) .bs-icon :first-child { fill: var(--bubble-star-open, var(--bubble-star-tap, #a0309a)); stroke: var(--bubble-star-open-line, var(--bubble-star-open, var(--bubble-star-tap, #a0309a))); }\n\
:is([data-bubble-star][aria-pressed=\"true\"], #bubble-star .bs-name) .bs-icon :last-child { stroke: var(--bubble-star-open-star, var(--bubble-star-paper, #fffdf8)); }\n\
mark.bs-mark { all: unset; background: color-mix(in srgb, var(--bs-accent) 32%, transparent); color: inherit; box-shadow: 0 2px 0 var(--bs-accent); cursor: pointer; }\n\
mark.bs-mark.bs-current { background: color-mix(in srgb, var(--bs-accent) 62%, transparent); }\n\
mark.bs-mark.bs-theirs { background: color-mix(in srgb, var(--bs-tap) 9%, transparent); box-shadow: none; border-bottom: 2px dashed var(--bs-tap); }   \n\
mark.bs-mark.bs-theirs.bs-current { background: color-mix(in srgb, var(--bs-tap) 24%, transparent); }\n\
#bubble-star .bs-bar { position: fixed; z-index: 50; display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; width: max-content;\n\
max-width: calc(100vw - 20px); background: var(--bs-paper); border: 1px solid var(--bs-ink); font: 400 15px/1.2 var(--bs-font); touch-action: none; cursor: grab;\n\
-webkit-user-select: none; user-select: none; }\n\
#bubble-star .bs-bar button { font: inherit; color: var(--bs-ink); background: transparent; border: 0; border-radius: 0; min-height: 44px; min-width: 44px;\n\
padding: 0 .65rem; cursor: pointer; white-space: nowrap; touch-action: none; }\n\
#bubble-star .bs-bar button[data-do=\"mode\"] { font-size: 1.2rem; padding: 0; }\n\
#bubble-star .bs-bar .bs-clear { color: var(--bs-tap); }\n\
#bubble-star .bs-bar .bs-count { color: var(--bs-ink); font-weight: 700; }\n\
#bubble-star .bs-sheet button { font: inherit; color: var(--bs-ink); background: var(--bs-paper); border: 1px solid var(--bs-line);\n\
border-radius: 0; min-height: 44px; min-width: 44px; padding: 0 .7rem; cursor: pointer; white-space: nowrap; }\n\
#bubble-star .bs-sheet .bs-save { background: var(--bs-ink); color: var(--bs-paper); border-color: var(--bs-ink); font-weight: 700; }\n\
#bubble-star .bs-bar .bs-add.bs-selected { background: var(--bs-accent); color: var(--bs-ink); font-weight: 700; }\n\
#bubble-star dialog.bs-sheet { width: 100%; max-width: 40rem; margin: 0 auto auto; padding: 1rem max(1rem, env(safe-area-inset-right, 0px)) 1rem max(1rem, env(safe-area-inset-left, 0px));\n\
border: 0; border-bottom: 1px solid var(--bs-ink); background: var(--bs-paper); color: var(--bs-ink); font: 400 16px/1.45 var(--bs-font);\n\
max-height: 90vh; overflow-y: auto; }\n\
#bubble-star dialog.bs-sheet::backdrop { background: color-mix(in oklab, var(--bs-ink) 30%, transparent); }\n\
#bubble-star .bs-sheet .bs-where { margin: 0 0 .4rem; font-weight: 700; }\n\
#bubble-star .bs-sheet textarea { display: block; width: 100%; margin-top: .2rem; font: 16px/1.4 var(--bs-font); color: var(--bs-ink);\n\
background: var(--bs-paper); border: 1px solid var(--bs-line); border-radius: 0; padding: .5rem; }\n\
#bubble-star .bs-export textarea { font: 16px/1.45 var(--bs-mono); white-space: pre-wrap; }   \n\
#bubble-star .bs-sheet .bs-actions { display: flex; flex-wrap: wrap; gap: .4rem; justify-content: flex-end; }\n\
#bubble-star .bs-panel { position: fixed; z-index: 60; width: min(30rem, calc(100vw - 20px)); background: var(--bs-paper); border: 1px solid var(--bs-ink);\n\
color: var(--bs-ink); font: 400 16px/1.45 var(--bs-font); }\n\
#bubble-star .bs-panel[hidden] { display: none; }\n\
#bubble-star .bs-head { display: flex; align-items: center; min-height: 40px; font-size: .9rem; touch-action: none; cursor: grab; -webkit-user-select: none; user-select: none; }\n\
#bubble-star .bs-head button { min-width: 40px; min-height: 40px; padding: 0 .6rem; font: inherit; color: var(--bs-ink); background: transparent; border: 0; cursor: pointer; touch-action: none; }\n\
#bubble-star .bs-head [data-do=\"prev\"], #bubble-star .bs-head [data-do=\"next\"] { font-size: 1.3rem; }\n\
#bubble-star .bs-head button:disabled { color: var(--bs-line); cursor: default; }\n\
#bubble-star .bs-head .bs-which, #bubble-star .bs-head .bs-whole { color: var(--bs-muted); white-space: nowrap; }\n\
#bubble-star .bs-head .bs-whole { margin-left: .4rem; overflow: hidden; text-overflow: ellipsis; }\n\
#bubble-star .bs-head .bs-danger { margin-left: auto; color: var(--bs-tap); }\n\
#bubble-star .bs-head [data-do=\"done\"] { font-weight: 700; }\n\
#bubble-star .bs-panel .bs-note { border-width: 1px 0 0; min-height: 3.4rem; }\n\
#bubble-star .bs-panel .bs-note[contenteditable=\"false\"] { max-height: 40vh; }   \n\
#bubble-star .bs-panel .bs-note:focus { outline: 0; box-shadow: inset 3px 0 0 var(--bs-accent); }\n\
#bubble-star .bs-panel .bs-thumbs { padding: .5rem; }\n\
#bubble-star dialog.bs-zoom { width: 100vw; height: 100vh; max-width: 100vw; max-height: 100vh; margin: 0; padding: 0; border: 0; background: transparent; }\n\
#bubble-star dialog.bs-zoom[open] { display: flex; align-items: center; justify-content: center; }\n\
#bubble-star dialog.bs-zoom::backdrop { background: color-mix(in oklab, var(--bs-ink) 88%, transparent); }\n\
#bubble-star dialog.bs-zoom .bs-copy-image { top: auto; right: auto; bottom: max(1rem, env(safe-area-inset-bottom, 0px)); padding: 0 1rem; font: 400 16px/1.2 var(--bs-font); }\n\
#bubble-star dialog.bs-zoom .bs-copy-image[hidden] { display: none; }\n\
#bubble-star dialog.bs-zoom img { max-width: 100%; max-height: 100%; object-fit: contain; }\n\
#bubble-star dialog.bs-zoom button { position: fixed; top: max(.5rem, env(safe-area-inset-top, 0px)); right: .5rem; min-width: 44px; min-height: 44px;\n\
font-size: 1.5rem; color: var(--bs-ink); background: var(--bs-paper); border: 1px solid var(--bs-line); border-radius: 0; }\n\
#bubble-star .bs-thumb img { cursor: zoom-in; }\n\
#bubble-star dialog.bs-sheet[open] { animation: bs-down .2s ease-out; }\n\
@keyframes bs-down { from { transform: translateY(-100%); } }\n\
#bubble-star .bs-note { min-height: 3.2rem; max-height: 9rem; overflow-y: auto; padding: .5rem; font: 16px/1.4 var(--bs-font);\n\
background: var(--bs-paper); border: 1px solid var(--bs-line); white-space: pre-wrap; overflow-wrap: anywhere; }\n\
#bubble-star .bs-note:empty::before { content: attr(data-placeholder); color: var(--bs-muted); }\n\
#bubble-star .bs-note:focus { outline: 2px solid var(--bs-accent); outline-offset: -1px; }\n\
#bubble-star .bs-thumbs[hidden] { display: none; }\n\
#bubble-star .bs-thumbs { display: flex; flex-wrap: wrap; gap: .5rem; }\n\
#bubble-star .bs-thumb { position: relative; }\n\
#bubble-star .bs-thumb img { display: block; height: 4.5rem; width: auto; border: 1px solid var(--bs-line); }\n\
#bubble-star .bs-thumb button { position: absolute; top: 0; right: 0; min-height: 32px; min-width: 32px; padding: 0; font-size: 1.1rem; }\n\
#bubble-star .bs-bar [hidden], #bubble-star .bs-bar:not(.bs-talking):not(.bs-paused) .bs-heard, #bubble-star .bs-bar:not(.bs-talking) .bs-while { display: none; }\n\
#bubble-star .bs-bar.bs-talking > :not(.bs-heard):not(.bs-while):not([data-do=\"talk\"]) { display: none; }\n\
#bubble-star .bs-bar.bs-talking { width: min(22rem, calc(100vw - 20px)); flex-wrap: nowrap; }\n\
#bubble-star .bs-bar .bs-heard { flex: 1; padding: .4rem 0 .4rem .7rem; line-height: 1.3; }\n\
#bubble-star .bs-bar.bs-deaf { border-width: 3px; border-color: var(--bs-warning); }\n\
#bubble-star .bs-bar.bs-deaf .bs-heard { font-weight: 700; }\n\
#bubble-star .bs-bar.bs-paused { width: min(22rem, calc(100vw - 20px)); flex-wrap: wrap; justify-content: flex-end; }\n\
#bubble-star .bs-bar.bs-paused .bs-heard { flex: 1 0 100%; box-sizing: border-box; padding: .5rem .7rem; border-bottom: 1px solid var(--bs-line); }\n\
#bubble-star .bs-bar.bs-elsewhere:not(.bs-talking) { max-width: min(22rem, calc(100vw - 20px)); flex-wrap: wrap; justify-content: flex-end; }\n\
#bubble-star .bs-bar .bs-others { flex: 1 0 100%; box-sizing: border-box; padding: .5rem .7rem; line-height: 1.3; border-bottom: 1px solid var(--bs-line); }\n\
#bubble-star .bs-bar .bs-issues { flex: 1 0 100%; text-align: left; padding: 0 .7rem; border-bottom: 1px solid var(--bs-line); }\n\
#bubble-star .bs-bar .bs-issues::before { content: ''; display: inline-block; width: .9em; height: .7em; margin-right: .5em; border-bottom: 2px dashed var(--bs-tap); background: color-mix(in srgb, var(--bs-tap) 9%, transparent); }\n\
#bubble-star .bs-head .bs-issue { margin-left: auto; padding: 0 .6rem; color: var(--bs-ink); white-space: nowrap; }\n\
#bubble-star .bs-bar .bs-others a { color: var(--bs-ink); }\n\
#bubble-star .bs-head .bs-danger[data-sure] { background: var(--bs-tap); color: var(--bs-paper); font-weight: 700; }\n\
#bubble-star .bs-bar .bs-ask { font-weight: 700; border-right: 1px solid var(--bs-line); }\n\
#bubble-star dialog:is(.bs-help, .bs-long) { width: min(26rem, calc(100vw - 2rem)); margin: auto; border: 1px solid var(--bs-ink); }\n\
#bubble-star dialog:is(.bs-help, .bs-long) p, #bubble-star dialog:is(.bs-help, .bs-long) ul { margin: 0 0 .8rem; }\n\
#bubble-star .bs-build { font-size: .8rem; color: var(--bs-muted); }\n\
#bubble-star .bs-name { display: flex; align-items: center; gap: .5rem; }\n\
#bubble-star dialog:is(.bs-help, .bs-long) ul { padding-left: 1.2rem; }\n\
#bubble-star dialog:is(.bs-help, .bs-long) a { color: var(--bs-ink); }\n\
#bubble-star dialog:is(.bs-help, .bs-long) li { margin: 0 0 .4rem; }\n\
#bubble-star dialog:is(.bs-help, .bs-long) .bs-go { display: inline-flex; align-items: center; min-height: 44px; padding: 0 .9rem; background: var(--bs-ink); color: var(--bs-paper); font-weight: 700; text-decoration: none; }\n\
#bubble-star dialog:is(.bs-help, .bs-long) .bs-actions { align-items: center; justify-content: space-between; }\n\
#bubble-star .bs-bar .bs-stop { background: var(--bs-ink); color: var(--bs-paper); font-weight: 700; }\n\
html.bs-pointing body { touch-action: manipulation; }\n\
#bubble-star .bs-dot { --tap: var(--bs-tap); position: absolute; z-index: 40; width: 44px; height: 44px; margin: -22px 0 0 -22px;\n\
cursor: grab; touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none;\n\
border: 2px solid color-mix(in oklab, var(--tap) 60%, transparent); background: color-mix(in oklab, var(--tap) 14%, transparent); }\n\
#bubble-star .bs-dot b { position: absolute; right: 0; top: 0; padding: 2px 3px; color: var(--tap); font: 700 11px/1 var(--bs-font); }\n\
#bubble-star .bs-dot.bs-over { pointer-events: none; }\n\
html:not(.bs-on) #bubble-star .bs-dot { display: none; }\n\
html:not(.bs-pointing) #bubble-star .bs-dot, html:not(.bs-pointing) #bubble-star .bs-dot b { pointer-events: none; }   \n\
#bubble-star .bs-dot.bs-over b { pointer-events: auto; }\n\
#bubble-star .bs-dot.bs-over b::after { content: \"\"; position: absolute; right: -14px; top: -14px; width: 36px; height: 36px; }";

// Talk: speak about a page while reading it, and point at things with a finger. The browser turns
// the speech into words (SpeechRecognition); this file puts beside them what was on the screen and
// what was tapped, in the order it happened, as Markdown for a coding agent.
//
// It knows nothing of the review that uses it (review.js). It gives one function:
//
//   var talker = makeTalker({
//     root: the element that holds the page's text,
//     host: the element that holds what Bubble Star draws, the squares too,
//     language: 'en-US',                       what it listens for: a browser hears one language at a time, and does not find out which
//     where: function (element, y) -> string,  the words for a place: a section, a figure
//     say: function (text, warn) {},           what to show while it listens; warn when it hears nothing
//     change: function (talk) {},              the talk so far, to keep: { at, lasted, taps, text }
//     done: function (talk, problem) {},       it stopped; talk is null when nothing was said or tapped
//     held: function (open, late) {},          the microphone is on during a pause, or no longer (see HOLD); late when the pause was too long
//     before: function () -> number            how many taps earlier talks of this page have, to count on from there
//   });
//   talker.start(); talker.stop(); talker.talking();
//   talker.listening()                         false while it waits for the last words after stop()
//   talker.forget()                            the next start begins a new talk
//   talker.open(); talker.release();           is such a microphone on, in a talk or in a pause; turn it off
//   talker.keepsOpen                           this is a phone where the microphone stays on
//   talker.point(what, where, { x, y })        something else the reader pointed at, such as a selection
//
// After stop(), start() goes on with the same talk, as often as one likes: its taps keep their squares and
// their numbers. A talk ends with forget(), or when the page is left.
//
// A tap inside an element with data-no-talk, such as the buttons of the tool that uses this, is not noted.
//
// Chrome and Safari may send the sound to their maker's service to recognize it. This file sends nothing.
var makeTalker = (function () {

  // ---- the text, from what was heard and what happened

  // A phrase is { shots: [{ t, text }], text }: the browser's guesses while it was spoken, and its last
  // word on it. A mark is { t, kind: 'tap' | 'view', ... }. Words reach the page after they are said, so a
  // mark goes after the words that had arrived LAG later. On an iPhone, in the first trial, half a
  // second left the marks a few words early.
  var LAG = 1200;
  function words(s) { return s.trim().split(/\s+/).filter(Boolean); }

  function plain(s) { return words(s.toLowerCase().replace(/[.,;:!?“”"’']/g, '')); }
  function holds(text, guess) {   // is at least half of a guess in this text? One or two words are too few to tell
    var there = plain(text), asked = plain(guess);
    var found = asked.filter(function (w) { var i = there.indexOf(w); if (i >= 0) there.splice(i, 1); return i >= 0; }).length;
    return asked.length < 3 || found >= asked.length / 2;
  }

  function weave(phrases, marks) {
    var out = [], left = marks.slice().sort(function (a, b) { return a.t - b.t; });
    phrases.slice().sort(function (a, b) { return a.shots[0].t - b.shots[0].t; }).forEach(function (p) {
      var said = words(p.text), from = 0, last = p.shots[p.shots.length - 1].t;
      while (left.length && left[0].t <= last) {
        var m = left.shift(), n = 0;
        p.shots.forEach(function (s) { if (s.t <= m.t + LAG) n = words(s.text).length; });
        n = Math.max(from, Math.min(n, said.length));
        if (n > from) out.push({ words: said.slice(from, n).join(' ') });
        out.push({ mark: m });
        from = n;
      }
      if (from < said.length) out.push({ words: said.slice(from).join(' ') });
    });
    left.forEach(function (m) { out.push({ mark: m }); });
    return out;
  }

  function clock(ms) {
    var s = Math.max(0, Math.round(ms / 1000));
    return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2);
  }

  function compose(talk) {
    var parts = [], now = null;
    weave(talk.phrases, talk.marks).forEach(function (piece) {
      if (piece.mark && piece.mark.kind === 'view') {
        if (now && now.where === piece.mark.where) return;
        now = { where: piece.mark.where, sees: piece.mark.sees, t: piece.mark.t, text: [], taps: [] };
        parts.push(now);
        return;
      }
      if (!now) {   // words that came before the first look was placed belong to what was on the screen when it began
        var first = talk.marks.filter(function (m) { return m.kind === 'view'; })[0] || { where: 'At the top', sees: '' };
        now = { where: first.where, sees: first.sees, t: talk.began, text: [], taps: [] }; parts.push(now);
      }
      if (piece.words) now.text.push(piece.words);
      else { now.text.push('[tap ' + piece.mark.n + ']'); now.taps.push(piece.mark); }
    });
    var out = [];
    parts.filter(function (p) { return p.text.length; }).forEach(function (p, i) {   // not a place only scrolled past
      out.push('### ' + (i + 1) + '. ' + p.where + ', at ' + clock(p.t - talk.began), '');
      if (p.sees) out.push('On the screen: “' + p.sees + '”', '');
      out.push(p.text.join(' '), '');
      p.taps.forEach(function (m) {
        out.push('- tap ' + m.n + ', at ' + clock(m.t - talk.began) + ': ' + m.what + (m.where !== p.where ? ' (' + m.where + ')' : ''));
      });
      if (p.taps.length) out.push('');
    });
    if (talk.trouble.length) {
      out.push('What went wrong: ' + talk.trouble.map(function (l) { return 'at ' + clock(l.t - talk.began) + ', ' + l.what; }).join('; ') + '.', '');
    }
    return out.join('\n').trim();
  }

  // ---- what is under a finger

  function flat(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function short(s, n) { s = flat(s); return s.length > n ? s.slice(0, n).replace(/\s\S*$/, '') + '…' : s; }

  function wordAt(x, y) {   // the word under the finger, between ⟦ ⟧, with some words around it
    var node, at, r;
    if (document.caretPositionFromPoint) {
      r = document.caretPositionFromPoint(x, y); if (r) { node = r.offsetNode; at = r.offset; }
    } else if (document.caretRangeFromPoint) {
      r = document.caretRangeFromPoint(x, y); if (r) { node = r.startContainer; at = r.startOffset; }
    }
    if (!node || node.nodeType !== 3) return '';
    var s = node.data, a = at, b = at;
    while (a > 0 && /\S/.test(s[a - 1])) a--;
    while (b < s.length && /\S/.test(s[b])) b++;
    if (a === b) return '';
    var range = document.createRange(); range.setStart(node, a); range.setEnd(node, b);
    var box = range.getBoundingClientRect();
    if (x < box.left - 12 || x > box.right + 12 || y < box.top - 12 || y > box.bottom + 12) return '';
    var block = node.parentElement.closest('p, li, h1, h2, h3, td, th, pre, figcaption, blockquote, div') || node.parentElement;
    var pre = document.createRange(); pre.setStart(block, 0); pre.setEnd(node, a);
    var post = document.createRange(); post.setStart(node, b); post.setEnd(block, block.childNodes.length);
    return '“…' + pre.toString().replace(/\s+/g, ' ').slice(-40) + '⟦' + s.slice(a, b) + '⟧' +
      post.toString().replace(/\s+/g, ' ').slice(0, 40) + '…”';
  }

  function nameOf(control) {
    var img = control.querySelector('img[alt]');
    return short(control.getAttribute('aria-label') || control.textContent || (img && img.alt) || control.title || control.name || control.type, 60);
  }

  function writtenNear(svg, x, y) {   // what a drawing says at this place, such as the number in a tile
    var best = '', least = 30;
    svg.querySelectorAll('text').forEach(function (t) {
      var b = t.getBoundingClientRect();
      var far = Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom));
      if (far < least && flat(t.textContent)) { least = far; best = flat(t.textContent); }
    });
    return best;
  }

  function whatIs(el, x, y) {
    var control = el.closest('button, a, input, select, textarea, summary, label');
    if (control) {
      return (control.tagName === 'A' ? 'the link' : control.tagName === 'BUTTON' ? 'the button' :
        control.type === 'range' ? 'the slider' : control.tagName === 'SUMMARY' ? 'the fold' : 'the control') + ' “' + nameOf(control) + '”';
    }
    var picture = el.closest('svg, canvas, img, video');
    if (picture) {
      while (picture.parentElement && picture.parentElement.closest('svg')) picture = picture.parentElement.closest('svg');
      var box = picture.getBoundingClientRect(), name = short(picture.getAttribute('aria-label') || picture.alt, 60);
      var near = picture.tagName.toLowerCase() === 'svg' ? short(writtenNear(picture, x, y), 60) : '';
      return (near ? '“' + near + '” in ' : '') + 'the picture' + (name ? ' “' + name + '”' : '') + ', ' +
        Math.round(100 * (x - box.left) / box.width) + '% from its left and ' + Math.round(100 * (y - box.top) / box.height) + '% from its top';
    }
    var word = wordAt(x, y);
    if (word) return (el.closest('pre') ? 'the code ' : 'the words ') + word;
    var block = el.closest('p, li, h1, h2, h3, pre, table, figure');
    return block ? 'beside “' + short(block.textContent, 60) + '”' : 'an empty place';
  }

  // ---- listening

  function makeTalker(options) {
    var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    var root = options.root, host = options.host, language = options.language || 'en-US';
    function ofPage(node) { return root.contains(node) && !host.contains(node); }
    var talk = null, rec = null, on = false, session = null, failures = 0, waiting = 0, ending = 0, asked = 0, kept = 0, last = 0;
    var deaf = false, seen = [];   // the last start gave no words; what each recognizer since this start told us
    var worked = false, tries = 0, any = false;   // the microphone has worked on this page; starts that gave nothing; words since the last start

    // HOLD. On an iPhone or iPad a recognizer that was stopped leaves every later one without words, in the same page and also after a
    // reload (tried on Pietro's iPhone on 1 January 2027, in Safari 27.2 and in Arc, with docs/mic-test.html; WebKit bug 321436). One that is never
    // closed hears on. So there stop() leaves the microphone open, and what is said during the pause is thrown away.
    // Every browser on an iPhone is WebKit. An iPad says that it is a Mac, one with a touch screen.
    var HOLD = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    var PAUSE = 5 * 60 * 1000, pausing = 0, closed = false;   // the longest the microphone stays on in a pause; it was closed once
    // After a reload the phone is as deaf as before it, and this page cannot ask: so the time the microphone was last on is kept in the
    // browser. Nobody can tell whether the browser was closed since, which repairs it: soon after, Talk says at once that it may hear nothing,
    // and later only when no words come.
    var LASTON = 'bubble-star-microphone', SOON = 30 * 60 * 1000, used = 0;
    if (HOLD) { try { used = +localStorage.getItem(LASTON) || 0; } catch (e) {} closed = Date.now() - used < SOON; }
    function use() { if (HOLD) try { localStorage.setItem(LASTON, String(Date.now())); } catch (e) {} }
    if (HOLD) window.addEventListener('pagehide', function () { if (open()) use(); });
    function open() { return !!(HOLD && session && session.started && !session.over); }
    function holding() { return open() && !!session.held; }
    function hold() {
      var s = session;
      s.held = true; clearTimeout(s.watching);
      clearTimeout(pausing); pausing = setTimeout(function () { release(true); }, PAUSE);
      if (options.held) options.held(true);
    }
    function release(late) {
      if (!HOLD) return;
      if (talk && !talk.ended) finish();
      clearTimeout(pausing);
      if (!holding()) return;
      closed = true; use();
      drop();
      if (options.held) options.held(false, late);
    }
    function resume() {   // the same recognizer goes on: what it says from here is new
      var s = session;
      clearTimeout(pausing);
      s.held = false; s.phrases = []; s.kept = []; s.results = 0; s.speech = s.waited = false; s.told.push('again');
      seen.push(s);
      if (options.held) options.held(false);
      options.say('Listening: scroll, speak, tap');
      watch(s);
    }
    // A phrase may have begun before the pause ended, and its words come back with the next ones: they are cut off.
    function fresh(s, i, text) {
      var old = s.past[i], had = old ? plain(old) : [], has = plain(text);
      if (!had.length || !has.length) return text;
      if (had[0] !== has[0] && !(had.length >= 3 && holds(text, old))) return text;   // Safari began the phrase anew
      return words(text).slice(had.length).join(' ');
    }

    function now(t) { return (t || Date.now()) - talk.away; }   // the talk's own time, without its pauses

    function wrong(what) { if (talk) talk.trouble.push({ t: now(), what: what }); }
    function made() {
      if (!talk.phrases.length && !talk.marks.some(function (m) { return m.kind === 'tap'; })) return null;
      return { at: new Date(talk.began).toISOString(), lasted: clock((talk.ended || now()) - talk.began),
        taps: talk.marks.filter(function (m) { return m.kind === 'tap'; }).length, text: compose(talk) };
    }
    function keep() {   // now and then, so that a reload does not lose what was said
      if (Date.now() - kept < 2000) return;
      kept = Date.now();
      var t = made();
      if (t && options.change) options.change(t);
    }

    function heard(s, i, text, final) {
      text = text.trim();
      var p = s.phrases[i], t = now();
      if (!text) return;   // Safari sometimes ends a phrase with nothing: keep the last guess
      if (p && !final) {
        // Safari may start a phrase over after a pause and drop what it had: keep both
        var had = words(p.text), has = words(text);
        if ((had.length >= 4 && has.length <= had.length / 2 && had[0].toLowerCase() !== has[0].toLowerCase()) || !holds(text, p.text)) {
          (s.kept[i] = s.kept[i] || []).push(p);
          p = null;
        }
      }
      if (final && p) {
        // The browser's last word may be about only a part of what it guessed: the pieces it holds become
        // one phrase, and a piece it does not hold stays as it was guessed, or its words would be lost.
        var pieces = (s.kept[i] || []).concat([p]), inside = pieces.filter(function (k) { return holds(text, k.text); });
        s.kept[i] = null;
        p = inside[0];
        if (inside.length > 1) {
          var shots = [], before = 0;
          inside.forEach(function (k) {   // the guesses of each piece, counted from the start of the whole
            var most = 0;
            k.shots.forEach(function (shot) {
              var n = words(shot.text).length; most = Math.max(most, n);
              shots.push({ t: shot.t, text: words(text).slice(0, before + n).join(' ') });
            });
            before += most;
          });
          talk.phrases = talk.phrases.filter(function (q) { return inside.indexOf(q) < 0; });
          p = { shots: shots, text: text };
          talk.phrases.push(p);
        }
      }
      if (!p) { p = { shots: [], text: '' }; talk.phrases.push(p); }
      s.phrases[i] = p;
      // a final text that comes long after the last guess must not swallow the marks in between
      if (!final || !p.shots.length) p.shots.push({ t: t, text: text });
      p.text = text;
      options.say(words(text).slice(-12).join(' '));
    }

    function listen() {
      var mine = { phrases: [], kept: [], past: [], results: 0, began: Date.now(), help: '', told: [] };
      session = mine;
      seen.push(mine); if (seen.length > 6) seen.splice(1, 1);
      var r = rec = new Recognition();
      r.lang = language; r.continuous = true; r.interimResults = true;
      ['start', 'audiostart', 'soundstart', 'speechstart', 'speechend', 'audioend', 'end', 'nomatch', 'error'].forEach(function (name) {
        r.addEventListener(name, function (e) {   // for the export, when no words come: how far the microphone got
          if (mine.told.length < 12) mine.told.push(name === 'error' ? e.error : name);
          if (name === 'speechstart') mine.speech = true;
        });
      });
      r.onstart = r.onaudiostart = function () {
        if (mine !== session) return;
        mine.started = worked = true; use();
        if (on && !any && !seen.renewed) options.say(HOLD && closed ? MAYBE : 'Listening: scroll, speak, tap', HOLD && closed);
      };
      r.onresult = function (e) {
        if (mine !== session) return;
        if (!talk || mine.held || talk.ended) {   // said during a pause: not kept, only marked as past
          for (var k = e.resultIndex; k < e.results.length; k++) mine.past[k] = e.results[k][0].transcript;
          return;
        }
        mine.results++; mine.started = worked = any = true;
        failures = tries = 0; last = Date.now();
        for (var i = e.resultIndex; i < e.results.length; i++) {
          heard(mine, i, fresh(mine, i, e.results[i][0].transcript), e.results[i].isFinal);
          mine.latest = { i: i, text: e.results[i][0].transcript };
        }
        keep();
      };
      r.onerror = function (e) {
        if (mine !== session || e.error === 'no-speech' || e.error === 'aborted') return;
        wrong('the browser said ' + e.error);
        failures++;
        mine.help = {
          'not-allowed': 'The microphone was refused. Allow it for this site in the browser’s settings, then tap Talk again.',
          'service-not-allowed': 'Speech is not available here. Open the page in Safari itself, with Dictation on (Settings, General, Keyboard).',
          'audio-capture': 'No microphone answered. Is another app using it?',
          'network': 'The speech service did not answer. Is the phone online?',
          'language-not-supported': 'This language is not available for speech here.'
        }[e.error] || '';
        if (mine.help && e.error !== 'network') {
          on = false;
          setTimeout(function () { if (mine === session) finish(mine.help); }, 1000);   // when no end follows
        }
      };
      r.onend = function () {   // it may stop by itself, after a silence: then it starts again
        if (mine !== session) return;
        mine.over = true;
        if (mine.held) { closed = true; session = rec = null; clearTimeout(pausing); if (options.held) options.held(false); return; }
        if (!on) return finish(mine.help);
        if (!mine.results && Date.now() - mine.began < 1000) failures++;
        if (failures >= 4) return finish(mine.help || 'The browser keeps stopping the microphone. ' + AGAIN);
        setTimeout(function () { if (mine === session) { if (on) listen(); else finish(mine.help); } }, 150);
      };
      try { r.start(); } catch (e) { return finish('The microphone could not start: ' + e.message + '. ' + AGAIN); }
      // On an iPhone a later start may give nothing: no start, no words, no error, no end. Then a new
      // recognizer is tried, and if that is silent too the reader is told. The first start of a page
      // is left alone, because the browser may be asking for the microphone.
      if (worked) setTimeout(function () { if (mine === session && on && !mine.started) stuck(); }, 4000);
      watch(mine);
    }
    function watch(mine) {
      // It may also say that it started, and then give no words however long one speaks. Nothing tells
      // that from a reader who is silent, so a new one is tried, once, and then the reader is told.
      clearTimeout(mine.watching);   // after a pause the same recognizer goes on, and its wait begins again
      mine.watching = setTimeout(function check() {
        if (mine !== session || !on || mine.results || !mine.started) return;
        if (mine.speech && !mine.waited) { mine.waited = true; mine.watching = setTimeout(check, 3000); return; }   // words may be on their way
        if (seen.renewed || HOLD) { unheard(); return; }   // on an iPhone a new one would hear less
        seen.renewed = true;
        if (!any) options.say('No words yet. Trying the microphone again…', true);
        drop();
        setTimeout(function () { if (on && !session) listen(); }, 300);
      }, 5000);
    }
    var AGAIN = 'Press Talk to try again. If it stays silent, reload the page: what you said is kept.';
    var MAYBE = 'Listening, but this phone may not hear you: its microphone was turned off before. If no words appear here, close the browser and open the page again.';
    var LOST = 'No words are coming. This phone may not hear again after its microphone was turned off. Close the browser and open the page again: what you said is kept.';
    function stuck() {
      wrong('the microphone did not answer');
      if (++tries >= 2) return finish('The microphone did not start. ' + AGAIN);
      options.say('The microphone did not answer. Trying again…');
      drop();
      setTimeout(function () { if (on && !session) listen(); }, 300);
    }
    function unheard() {
      if (HOLD) {
        if (!any) options.say(closed || used ? LOST : 'No words yet. If you are speaking, the microphone does not hear you.', true);
        return;
      }
      if (any) { options.say('No new words for a while. If you are speaking, press Stop, then Talk.'); return; }
      deaf = true;
      options.say('No words are coming. If you are speaking, press Stop, then Talk.', true);
    }
    function reopen(then) {   // after a start that heard nothing: open the microphone in another way and close it, so that the browser sets it up again
      var over = false, go = function (what) {
        if (over) return;
        over = true; seen.reopened = what;
        if (on && !session) then();
      };
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return go('not possible');
      setTimeout(function () { go('no answer'); }, 8000);   // the browser may be asking the reader
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        setTimeout(function () {
          var track = stream.getTracks()[0], what = track && track.muted ? 'muted' : 'open';
          stream.getTracks().forEach(function (k) { k.stop(); });
          setTimeout(function () { go(what); }, 200);
        }, 300);
      }, function (e) { go(e.name); });
    }
    function history() {   // what the recognizers of this start told us, in a line
      var agent = /(Version|Chrome|CriOS|Firefox)\/[\d.]+/.exec(navigator.userAgent);
      // The browser's settings for sound (navigator.audioSession) are read and never set. From 31 December 2026, for a day, stop() set
      // the type to 'auto': on an iPhone each start after that heard nothing, where the version before could stop and start again.
      var sound = navigator.audioSession, state = sound ? 'sound ' + sound.type + (sound.state ? ' and ' + sound.state : '') + '; ' : '';
      return (agent ? agent[0] + '; ' : '') + 'start ' + talk.starts + (talk.pause ? ', ' + talk.pause + ' s after Stop' : '') + '; ' + state + (seen.reopened ? 'microphone opened again: ' + seen.reopened + '; ' : '') +
        seen.map(function (s, i) { return 'try ' + (i + 1) + ': ' + (s.told.join(' ') || 'nothing') + (s.results ? ' and ' + s.results + ' results' : ''); }).join(', ');
    }
    function drop() {   // let go of a recognizer, so that the next one finds the microphone free
      var r = rec; session = null; rec = null;
      if (!r) return;
      r.onstart = r.onaudiostart = r.onresult = r.onerror = r.onend = null;
      try { r.abort(); } catch (e) {}
    }

    function start() {
      if (talk && !talk.ended) return;
      if (talk) {   // go on: a pause counts two seconds, however long it was, which keeps the taps before it from the words after it
        talk.away += Date.now() - talk.stopped - 2000;
        talk.pause = Math.round((Date.now() - talk.stopped) / 1000); talk.starts++;
        talk.ended = 0;
      } else {
        talk = { began: Date.now(), away: 0, ended: 0, stopped: 0, starts: 1, pause: 0, phrases: [], marks: [], trouble: [],
                 before: options.before ? options.before() : 0 };
      }
      failures = 0; kept = 0; tries = 0; any = false; last = Date.now(); seen = [];
      if (!Recognition) return finish('This browser cannot turn speech into text. Try the page in Safari or Chrome itself, not inside another app.');
      on = true;
      look();
      options.say('Starting the microphone…');
      waiting = setTimeout(function () { if (on && !any && !HOLD) options.say('No words yet. If you are speaking, press Stop, then Talk.', true); }, 11000);
      if (holding()) resume();
      else if (deaf) { deaf = false; session = null; reopen(listen); } else listen();
    }

    function stop() {
      if (!on) {   // pressed again while it waits for the last words: go on at once, unless it was one press that came twice
        if (talk && !talk.ended && Date.now() - asked > 400) { finish(); start(); }
        return;
      }
      on = false; asked = Date.now();
      if (!session) return finish();   // between two recognizers there are no last words to wait for
      options.say('Waiting for the last words…');
      if (open()) { ending = setTimeout(function () { finish(); }, 1200); return; }
      try { rec.stop(); } catch (e) {}
      ending = setTimeout(function () { finish(); }, 2000);
    }

    function finish(problem) {
      if (!talk || talk.ended) return;
      clearTimeout(ending); clearTimeout(waiting);
      // said in the text, so that a microphone that stopped hearing is not taken for a reader who was silent
      var silent = Math.round((Date.now() - last) / 1000);
      if (!problem && silent >= 10) wrong('no words had come for ' + silent + ' seconds (' + history() + ')');
      if (!problem && silent >= 5 && !any && Recognition) {
        deaf = !HOLD;
        problem = HOLD ? 'No words were heard. If you were speaking, close the browser and open the page again: your taps are kept.' :
          'No words were heard. If you were speaking, press Talk again. If that does not help, reload the page: your taps are kept.';
      }
      on = false; talk.ended = now(); talk.stopped = Date.now();
      if (open() && !session.help) {
        if (session.latest) session.past[session.latest.i] = session.latest.text;
        hold();
      } else drop();
      options.done(made(), problem || '');
    }

    function forget() {
      if (on || (talk && !talk.ended)) finish();
      if (talk) talk.marks.forEach(function (m) { if (m.dot) m.dot.remove(); });
      talk = null; latest = null;
    }

    // ---- what is on the screen, and what is tapped

    function look(settled) {
      if (!talk || talk.ended) return;
      var y = window.innerHeight * 0.4, el = document.elementsFromPoint(window.innerWidth / 2, y).filter(function (x) { return !host.contains(x); })[0];
      if (!el) return;
      var where = options.where(el, y), last = null;
      talk.marks.forEach(function (m) { if (m.kind === 'view') last = m; });
      if (last && last.where === where) return;
      var figure = el.closest('figure'), block = figure ? figure.querySelector('figcaption') || figure : el.closest('p, li, pre, h1, h2, h3, table');
      talk.marks.push({ t: now() - (settled ? 250 : 0), kind: 'view', where: where, sees: block && root.contains(block) ? short(block.textContent, 90) : '' });
    }
    var still = 0;
    window.addEventListener('scroll', function () { clearTimeout(still); if (on) still = setTimeout(function () { look(true); }, 250); }, { passive: true });

    function point(what, where, at, t, over) {
      if (!on) return null;
      var m = { t: now(t), kind: 'tap', n: 0, where: where, what: what };
      talk.marks.push(m);
      if (at) square(m, at, over);
      count();
      keep();
      return m;
    }
    function count() {   // 1, 2, 3, with no gap, also after one was taken back, and on from the taps of earlier talks
      var n = talk.before;
      talk.marks.forEach(function (m) { if (m.kind === 'tap') { m.n = ++n; if (m.dot) m.dot.firstChild.textContent = n; } });
    }
    function square(m, at, over) {   // the square around the place, with its number
      var dot = m.dot = document.createElement('span');
      dot.mark = m; dot.setAttribute('aria-hidden', 'true');
      dot.appendChild(document.createElement('b'));
      host.appendChild(dot);
      stand(dot, at, over);
    }
    function stand(dot, at, over) {
      dot.className = 'bs-dot' + (over ? ' bs-over' : '');
      var zero = host.getBoundingClientRect();   // the squares are placed from the host, wherever the page's own styles put it
      dot.style.left = (at.x - zero.left) + 'px'; dot.style.top = (at.y - zero.top) + 'px';
    }

    // Safari on a phone gives no click for a tap on plain text, so a tap is read from the finger: down
    // and up in one place, quickly. It leaves a square with its number around the place. A tap on that
    // square takes the tap back, and a drag moves it to what was meant. Over something that answers a finger
    // only the number does, so that a slider or a figure can still be used.
    var USED = 'button, a, input, select, textarea, summary, label, svg, canvas, video';
    function takeBack(dot) {
      talk.marks = talk.marks.filter(function (m) { return m !== dot.mark; });
      if (latest && latest.mark === dot.mark) latest = null;
      dot.remove();
      count();
      kept = 0; keep();
    }
    function under(x, y) {   // the page's own element there, below the squares
      return document.elementsFromPoint(x, y).filter(function (el) { return ofPage(el) && !el.closest('[data-no-talk]'); })[0];
    }
    function meant(dot, x, y) {   // a square was dragged: its tap is about what is there now
      var el = under(x, y);
      if (!el) return false;
      dot.style.visibility = 'hidden';   // the word is looked for under it
      dot.mark.what = whatIs(el, x, y); dot.mark.where = options.where(el, y);
      dot.style.visibility = '';
      stand(dot, { x: x, y: y }, !!el.closest(USED));
      kept = 0; keep();
      return true;
    }
    var down = null, latest = null;
    document.addEventListener('pointerdown', function (e) {
      var dot = e.target.closest && e.target.closest('.bs-dot');
      if (on && e.isPrimary && dot) {
        var b = dot.getBoundingClientRect();
        down = { x: e.clientX, y: e.clientY, t: Date.now(), dot: dot, from: { x: b.left + b.width / 2, y: b.top + b.height / 2 } };
        e.preventDefault();
        return;
      }
      down = on && e.isPrimary && ofPage(e.target) && !e.target.closest('[data-no-talk]') ? { x: e.clientX, y: e.clientY, t: Date.now(), el: e.target } : null;
      if (down) { down.what = whatIs(e.target, e.clientX, e.clientY); down.where = options.where(e.target, e.clientY); }   // before the press changes it
    }, true);
    document.addEventListener('pointermove', function (e) {
      if (!down || !down.dot || !e.isPrimary || !on) return;
      var dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!down.moved && Math.hypot(dx, dy) < 8) return;
      down.moved = true;
      stand(down.dot, { x: down.from.x + dx, y: down.from.y + dy }, down.dot.classList.contains('bs-over'));
    }, true);
    document.addEventListener('pointercancel', function () {
      if (down && down.moved) stand(down.dot, down.from, down.dot.classList.contains('bs-over'));
      down = null;
    }, true);
    document.addEventListener('pointerup', function (e) {
      var d = down; down = null;
      if (d && d.dot && d.moved && on) {   // dropped off the page's text, it goes back
        if (!meant(d.dot, d.from.x + e.clientX - d.x, d.from.y + e.clientY - d.y)) stand(d.dot, d.from, d.dot.classList.contains('bs-over'));
        return;
      }
      if (!d || !on || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12 || Date.now() - d.t > 500) return;
      if (d.dot) { takeBack(d.dot); return; }
      latest = { mark: point(d.what, d.where, d, d.t, !!d.el.closest(USED)), el: d.el, t: Date.now() };
    }, true);
    root.addEventListener('change', function (e) {   // a slider that was moved, a choice that was made
      var el = e.target;
      if (!on || !ofPage(el) || !el.matches('input, select') || el.closest('[data-no-talk]')) return;
      var chosen = el.tagName === 'SELECT' ? flat(el.selectedOptions[0] && el.selectedOptions[0].textContent) : /checkbox|radio/.test(el.type) ? (el.checked ? 'on' : 'off') : el.value;
      var what = whatIs(el, 0, 0) + ', now at ' + chosen;
      if (latest && latest.mark && (latest.el === el || (latest.el.closest('label') || {}).control === el) && Date.now() - latest.t < 1000) latest.mark.what = what;
      else {
        var b = el.getBoundingClientRect();
        point(what, options.where(el, b.top), { x: b.left + b.width / 2, y: b.top + b.height / 2 }, 0, true);
      }
    }, true);
    document.addEventListener('click', function (e) {   // while talking, a link is pointed at, not followed
      if (on && ofPage(e.target) && e.target.closest('a')) e.preventDefault();
    }, true);

    return { start: start, stop: stop, forget: forget, open: open, release: release, keepsOpen: HOLD, point: point, listening: function () { return on; },
      talking: function () { return !!talk && !talk.ended; } };
  }
  return makeTalker;
})();

// The comments that others sent: a review that became an issue on GitHub says which page it is about and quotes the words of each
// comment. This reads the open issues of a repository that anybody may read, and gives back the comments that are about `page`. The only
// request Bubble Star makes, and only on a page that names its repository (data-issues), when a reader opens the review.
//   openComments(page, done)   done gets [{ id, quote, prefix, suffix, where, text, who, at, number, url, answers, issue: true }]
// Anybody can open an issue, and its words would be on the author's page. So an issue counts when somebody of the repository wrote it, or when
// it has the label on-page, which only they can give. pan-pan opens every issue in the name of the repository's owner, and its first line says
// who wrote the review: a reader's needs the label too.
var LET_IN = ['OWNER', 'MEMBER', 'COLLABORATOR'], LABEL = 'on-page', FRESH = 60 * 1000;
function openComments(page, done) {
  var repo = page.issues, key = 'bubble-star-issues:' + repo, kept = null;
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo || '')) return;
  // GitHub answers 60 requests an hour to somebody who is not signed in, so one answer serves every page of a tab for a minute, and
  // no more. It was five minutes: Pietro sent a review, loaded its page again and did not find it (2 January 2027). The browser keeps the answer
  // for another minute unless it is told to ask whether it changed (no-cache)
  try { kept = JSON.parse(sessionStorage.getItem(key)); } catch (e) {}
  if (kept && Date.now() - kept.at < FRESH) { give(kept.list); return; }
  fetch('https://api.github.com/repos/' + repo + '/issues?state=open&per_page=100', { cache: 'no-cache', headers: { Accept: 'application/vnd.github+json' } })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (all) {
      var list = [];
      all.forEach(function (issue) {
        var named = (issue.labels || []).some(function (l) { return (l.name || l) === LABEL; });
        var by = sender(issue), own = LET_IN.indexOf(issue.author_association) >= 0 && (!by || by === (issue.user || {}).login);
        if (!issue.pull_request && (named || own)) list = list.concat(readIssue(issue, repo));
      });
      try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), list: list })); } catch (e) {}
      give(list);
    })
    .catch(function () {});   // no network, or too many requests: the page is as it was without them
  function plain(path) { return path.replace(/index\.html$/, ''); }
  function give(list) {
    done(list.filter(function (c) {   // the same source is the same page, also in a preview at another address
      return page.source && c.source ? c.source === page.source : c.page && plain(c.page) === plain(location.origin + location.pathname);
    }));
  }
}
function forgetIssues(page) { try { sessionStorage.removeItem('bubble-star-issues:' + page.issues); } catch (e) {} }   // the next look asks GitHub
function sender(issue) { return (/^@\u200b?([\w-]+) sent this review through /.exec(issue.body || '') || [])[1]; }
function readIssue(issue, repo) {   // the text of an export, back to its comments; [] for an issue that is not one
  // pan-pan puts an invisible space after an @, so that a name in a review calls nobody
  var body = (issue.body || '').replace(/\r\n/g, '\n').replace(/@\u200b/g, '@');
  var box = /```yaml\n(format: bubble-star\/1\n[\s\S]*?)\n```/.exec(body), out = [];
  if (!box) return out;
  function setting(name) {
    var line = new RegExp('^' + name + ': (".*")$', 'm').exec(box[1]);
    try { return line ? String(JSON.parse(line[1])) : ''; } catch (e) { return ''; }
  }
  var parts = body.slice(box.index + box[0].length).split(/^## (?=\d+\. |Talk \d+, )/m).slice(1);
  parts.forEach(function (part, i) {
    var end = part.indexOf('\n'), head = end < 0 ? part : part.slice(0, end), text = end < 0 ? '' : part.slice(end + 1);
    var around = /^Around it: “…([\s\S]*?)⟦([\s\S]*?)⟧([\s\S]*?)…”$/m.exec(text);
    if (around) text = text.slice(around.index + around[0].length);
    text = text.replace(/^\s*From page revision .*\n/, '').replace(/^\s*\(Not found on the page any more\.\)\n/, '').trim();
    text = text.replace(/\n*^!\[[^\]\n]*\]\(\S+\)$/gm, '').trim();   // the pictures are in the issue, and their names in the line before them
    if (!text) return;
    out.push({
      id: 'i' + issue.number + '-' + i, issue: true, page: setting('page'), source: setting('source'),
      quote: around ? around[2].trim() : '', prefix: around ? around[1] : '', suffix: around ? around[3] : '',
      where: head.replace(/^\d+\. /, '').replace(/^(Talk) .*/, '$1').replace(/ \(#[^)]*\)/, ''), text: text.replace(/^#+ /gm, ''),
      who: sender(issue) || (issue.user || {}).login || '', number: issue.number, answers: issue.comments || 0,
      url: 'https://github.com/' + repo + '/issues/' + issue.number
    });
  });
  return out;
}

// The review: select text, comment on it, keep the comments in this browser, export them as Markdown with a
// YAML block for a person or a coding agent. `root` is the element that holds the page's text, `host` the one
// that holds what Bubble Star draws, `page` the settings (start.js).
// Each part is between `// part:` lines.
function review(root, host) {
  function ofPage(node) { return root.contains(node) && !host.contains(node); }   // the root may be the whole body

  // part: anchor
  // A comment points at the text it quotes, with a few words around it (as a W3C text quote
  // selector does), and the heading it is under. Not at an element: the page is rebuilt from its
  // source, and the text is what stays. The text of the page is its text nodes, in order.
  var CONTEXT = 32;
  var BLOCKS = 'p, li, h1, h2, h3, h4, pre, td, th, caption, blockquote, summary, dt, dd, div, nav';
  function textIndex() {
    // a line break between blocks, so the words around a quote read "page Select", not "pageSelect"
    var nodes = [], text = '', last = null;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode.closest('script, style, noscript, template, #bubble-star, .bs-line');
        return p ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    for (var n = walker.nextNode(); n; n = walker.nextNode()) {
      var block = n.parentNode.closest(BLOCKS);
      if (nodes.length && block !== last) text += '\n';
      last = block;
      nodes.push({ node: n, start: text.length });
      text += n.data;
    }
    return { nodes: nodes, text: text };
  }
  function pointToIndex(idx, container, offset) {
    if (container.nodeType === 3) {
      for (var i = 0; i < idx.nodes.length; i++)
        if (idx.nodes[i].node === container) return idx.nodes[i].start + offset;
    }
    var at = document.createRange();
    at.setStart(container, offset);
    for (var j = 0; j < idx.nodes.length; j++)   // the first text node after the point
      if (at.comparePoint(idx.nodes[j].node, 0) >= 0) return idx.nodes[j].start;
    return idx.text.length;
  }
  function sectionOf(node) {
    var found = { title: '', id: '' };
    root.querySelectorAll('h1, h2, h3').forEach(function (h) {
      if (!host.contains(h) && h.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING)
        found = { title: h.textContent.trim(), id: h.id || '' };
    });
    return found;
  }
  // the number a numbered page shows at a heading (2, or 2.1), counted as its style counts it;
  // '' on a page without numbers. Asked when exporting, so an older comment gets it too.
  function sectionNumber(id) {
    var section = 0, part = 0, number = '';
    if (!id) return number;
    root.querySelectorAll('h2.numbered, h3.numbered').forEach(function (h) {
      if (number) return;
      if (h.tagName === 'H2') { section += 1; part = 0; } else part += 1;
      if (h.id === id) number = part ? section + '.' + part : String(section);
    });
    return number;
  }
  // the number of the figure a selection is in ('3' for #figure-3), or ''
  function figureOf(node) {
    var el = node && node.nodeType === 1 ? node : node && node.parentElement;
    var fig = el && el.closest ? el.closest('[id^="figure-"]') : null;
    return fig ? fig.id.slice(7) : '';
  }
  function describe(range) {
    var idx = textIndex();
    var s = pointToIndex(idx, range.startContainer, range.startOffset);
    var e = pointToIndex(idx, range.endContainer, range.endOffset);
    var quote = idx.text.slice(s, e);
    if (!quote.trim()) return null;
    return { quote: quote, prefix: idx.text.slice(Math.max(0, s - CONTEXT), s),
             suffix: idx.text.slice(e, e + CONTEXT), section: sectionOf(range.startContainer),
             figure: figureOf(range.startContainer) };
  }
  function locate(note, idx) {
    // every place the quote is, scored by how much of its context matches; the best wins
    var best = null, bestScore = -1;
    for (var at = idx.text.indexOf(note.quote); at >= 0; at = idx.text.indexOf(note.quote, at + 1)) {
      var before = idx.text.slice(Math.max(0, at - note.prefix.length), at);
      var after = idx.text.slice(at + note.quote.length, at + note.quote.length + note.suffix.length);
      var score = common(before, note.prefix, true) + common(after, note.suffix, false);
      if (score > bestScore) { best = at; bestScore = score; }
    }
    return best === null ? null : { start: best, end: best + note.quote.length };
  }
  // An issue has the words with every run of spaces and line breaks as one space. They are looked for in the page's text made the same way,
  // and the place found is given in the page's own text.
  function locateFlat(note, idx) {
    var text = '', from = [], space = false;
    for (var i = 0; i < idx.text.length; i++) {
      var c = idx.text[i], blank = /\s/.test(c);
      if (blank && space) continue;
      space = blank;
      text += blank ? ' ' : c;
      from.push(i);
    }
    var at = locate(note, { text: text });
    return at && { start: from[at.start], end: from[at.end - 1] + 1 };
  }
  function common(a, b, fromEnd) {
    var n = 0;
    while (n < a.length && n < b.length &&
           (fromEnd ? a[a.length - 1 - n] === b[b.length - 1 - n] : a[n] === b[n])) n++;
    return n;
  }

  // part: mark
  // A located comment is drawn with <mark> around each piece of text it covers (a quote can
  // cross a link or a paragraph). Marks only wrap text, so the text of the page stays the same.
  function mark(note) {
    if (!note.quote) return;   // a comment on the whole page has nothing to mark
    var idx = textIndex(), at = (note.issue ? locateFlat : locate)(note, idx);
    note.found = !!at;
    if (!at) return;
    idx.nodes.forEach(function (n) {
      var a = Math.max(at.start, n.start) - n.start;
      var b = Math.min(at.end, n.start + n.node.data.length) - n.start;
      if (b <= a || !n.node.data.slice(a, b).trim()) return;
      if (n.node.parentNode.closest('table') && !n.node.parentNode.closest('td, th, caption')) return;
      var t = n.node;
      if (b < t.data.length) t.splitText(b);
      if (a > 0) t = t.splitText(a);
      var m = document.createElement('mark');
      m.className = 'bs-mark' + (note.issue ? ' bs-theirs' : '');
      m.dataset.id = note.id;
      t.parentNode.replaceChild(m, t);
      m.appendChild(t);
    });
  }
  function unmarkAll() {
    root.querySelectorAll('mark.bs-mark').forEach(function (m) {
      var p = m.parentNode;
      while (m.firstChild) p.insertBefore(m.firstChild, m);
      p.removeChild(m);
      p.normalize();
    });
  }
  function drawAll() {
    unmarkAll();
    theirs.concat(notes, older.filter(function (x) { return !isTalk(x); })).forEach(mark);
    var idx = textIndex();
    function place(note) {   // the page's order: a comment on the whole page first, one not found last
      if (!note.quote) return -1;
      var m = root.querySelector('mark.bs-mark[data-id="' + note.id + '"]');
      return m ? pointToIndex(idx, m.firstChild, 0) : Infinity;
    }
    notes.sort(function (a, b) { return place(a) - place(b); });
  }

  // part: store
  // The comments of a page live in this browser's localStorage, one key per page and revision,
  // so a new version starts with no comments and the old ones stay with the version they are on.
  // Whether the review mode is open is kept too, so a page opens the way it was left.
  var PREFIX = 'bubble-star:', KEY = PREFIX + page.page + '@v' + page.version;
  var MODE = 'bubble-star-open:' + page.page;
  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; }
  }
  function save() {
    copiedAll = false;
    here();
    try {
      localStorage.setItem(KEY, JSON.stringify(notes.map(function (n) {
        return { id: n.id, quote: n.quote, prefix: n.prefix, suffix: n.suffix,
                 section: n.section, figure: n.figure || '', text: n.text, at: n.at, images: n.images,
                 commit: n.commit || page.commit || '' };
      })));
      full = false;
    } catch (e) { full = true; }   // the browser's storage is full: screenshots take the most
  }
  function remember(on) {
    try { if (on) localStorage.setItem(MODE, '1'); else localStorage.removeItem(MODE); } catch (e) {}
  }
  // A site that had the review mode before it was Bubble Star names the page's old key (`data-old-page`). What a reader
  // left there is copied once, and stays where it was too: two sites on one domain may have used the same old key.
  var MOVED = 'bubble-star-moved:' + page.page;
  if (page.oldPage) try {
    if (!localStorage.getItem(MOVED)) {
      var olds = {};
      olds['nimib-review:' + page.oldPage + '@v'] = PREFIX + page.page + '@v';
      olds['nimib-talks:' + page.oldPage + '@v'] = 'bubble-star-talks:' + page.page + '@v';
      olds['nimib-review-copied:' + page.oldPage] = 'bubble-star-copied:' + page.page;
      Object.keys(localStorage).forEach(function (k) {
        Object.keys(olds).forEach(function (start) {
          var name = olds[start] + k.slice(start.length);
          if (k.indexOf(start) === 0 && localStorage.getItem(name) === null) localStorage.setItem(name, localStorage.getItem(k));
        });
      });
      localStorage.setItem(MOVED, '1');
    }
  } catch (e) {}   // no room for a copy: the old ones are still there, and the next visit tries again
  // PICKED is written by the page that lists what the browser keeps (docs/assets/kept.js): the ones a reader copied there, with the same sign.
  // For the bar of another page of this site: where the comments of this one are. What was sent is remembered too, each comment and talk
  // with a short sign of its words, so that one changed afterwards counts as new.
  var WHERE = 'bubble-star-where:', SENT = 'bubble-star-sent:', PICKED = 'bubble-star-picked:', placed = false;
  function here() {
    if (placed) return;
    try { localStorage.setItem(WHERE + page.page, JSON.stringify({ path: location.pathname, title: page.title, source: page.source || '' })); placed = true; } catch (e) {}
  }
  function object(key) {
    try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { return {}; }
  }
  function sign(x) {
    var t = (x.text || '') + '|' + (x.images || []).length, h = 0;
    for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
    return t.length + '.' + h;
  }
  function wasSent(marks, x) { return marks[x.id || x.at] === sign(x); }
  var sentMarks = object(SENT + page.page);
  var notes = read(KEY).filter(function (n) { return !empty(n); });   // one left open and empty is not a comment
  var older = [];   // what older revisions of this page left and no export has copied: to read and to delete, not to change
  var theirs = [];   // the comments on this page in the open issues of its repository (issues.js): to read, apart from the reader's own
  function isTalk(x) { return x.lasted !== undefined; }
  var current = -1, full = false, on = false;
  var copiedAll = false;   // nothing changed since the last export

  // part: mode
  // Reading is the default: no bar and no marks, only a bubble with a star, which opens the review.
  // It is the page's own button, `<button data-bubble-star></button>` anywhere, such as in a header, or, on a page
  // that has none, a small one that floats in a corner and can be dragged. The page can also leave it out
  // (`data-button="none"`): then only a link to page/?review opens the review.
  // A page that says its revision shows it, *Page revision 12 · edited 10 Nov 2026*, in its
  // element with `data-bubble-star-revision`, or under its lede or title.
  // The drawing sits a little low in its square, so that the star, and not the tail, is level with the icons beside it.
  var STAR = '<svg class="bs-icon" viewBox="0 -1.5 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 3h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-9l-5 4v-4H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M12 6.4v7.2M8.9 8.2l6.2 3.6M15.1 8.2l-6.2 3.6"/></svg>';
  if (page.version) {
    var slot = document.querySelector('[data-bubble-star-revision]');
    if (!slot) {
      slot = document.createElement('p');
      var after = root.querySelector('.lede') || root.querySelector('h1');
      if (after) after.insertAdjacentElement('afterend', slot); else root.prepend(slot);
    }
    slot.classList.add('bs-line');
    slot.textContent = 'Page revision ' + page.version + (page.updated ? ' · edited ' + page.updated : '') +
      (page.library ? ' · written for ' + page.library : '');
  }
  var toggle = document.querySelector('[data-bubble-star]'), own = !toggle;   // the page's own button, or one that floats
  if (own) {
    toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'bs-bubble';
    host.appendChild(toggle);
  }
  if (!toggle.firstElementChild && !toggle.textContent.trim()) toggle.innerHTML = STAR;
  toggle.setAttribute('data-no-talk', '');
  toggle.addEventListener('click', function () { setMode(!on); });
  function setMode(open) {
    on = open;
    remember(on);
    document.documentElement.classList.toggle('bs-on', on);
    toggle.title = on ? 'Close the review' : 'Comment on this page';
    toggle.setAttribute('aria-label', toggle.title);
    toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
    toggle.hidden = own && (on || page.button === 'none');   // the bar takes the place of the floating one
    bar.hidden = !on;
    if (on) { drawAll(); askIssues(); } else { if (talker.listening() && !talker.keepsOpen) talker.stop(); talker.release(); leave(); unmarkAll(); pending = null; }
    putAll();
    show(); showTalk();
    if (on && !explained()) explain();
  }

  // part: move
  // The bubble, the bar and the comment's box float over the page and can be dragged, from anywhere that is not
  // text. Where they are is kept as a share of the free room, 0 to 1 each way, so that 1, 1 is the
  // bottom right corner of any screen, however wide the bar is. The room is what is really in sight
  // (visualViewport): on a phone the keyboard takes half of it, and Safari pushes what is fixed to the
  // top of the page out of sight when it opens.
  var ROOM = 10, movers = [];
  var places = {};   // by key: the bubble and the bar share one, so that one stands where the other did
  function movable(el, key, start, grip) {
    var drag = null, moved = false;
    if (!places[key]) {
      places[key] = start;
      try { places[key] = JSON.parse(localStorage.getItem(key)) || start; } catch (e) {}
    }
    function sight() {
      var v = window.visualViewport;
      return v ? { x: v.offsetLeft, y: v.offsetTop, w: v.width, h: v.height } : { x: 0, y: 0, w: window.innerWidth, h: window.innerHeight };
    }
    function free(s) { return { w: Math.max(1, s.w - el.offsetWidth - 2 * ROOM), h: Math.max(1, s.h - el.offsetHeight - 2 * ROOM) }; }
    function put() {
      if (el.hidden) return;
      var s = sight(), f = free(s);
      el.style.left = Math.round(s.x + ROOM + places[key].x * f.w) + 'px';
      el.style.top = Math.round(s.y + ROOM + places[key].y * f.h) + 'px';
    }
    el.addEventListener('pointerdown', function (e) {
      moved = false;
      if (!e.isPrimary || !e.target.closest(grip)) return;
      e.preventDefault();   // and a selection on the page stays
      drag = { x: e.clientX, y: e.clientY, at: places[key] };
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag || !e.isPrimary) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 8) return;
      moved = true;
      var f = free(sight());
      places[key] = { x: Math.min(1, Math.max(0, drag.at.x + dx / f.w)), y: Math.min(1, Math.max(0, drag.at.y + dy / f.h)) };
      put();
    });
    function drop() {
      if (drag && moved) { try { localStorage.setItem(key, JSON.stringify(places[key])); } catch (e) {} }
      drag = null;
    }
    window.addEventListener('pointerup', drop);
    window.addEventListener('pointercancel', drop);
    el.addEventListener('click', function (e) {   // the end of a drag is not a press
      if (moved) { e.stopImmediatePropagation(); e.preventDefault(); moved = false; }
    }, true);
    if (window.ResizeObserver) new ResizeObserver(put).observe(el);
    movers.push(put);
    return put;
  }
  function putAll() { movers.forEach(function (put) { put(); }); }
  window.addEventListener('resize', putAll);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', putAll);
    window.visualViewport.addEventListener('scroll', putAll);
  }

  // part: bar
  // A small bar floats over the page, at the bottom right until it is moved.
  // It is there only while the review is open: *Note* writes one on the whole page (*Comment ✓* on the words
  // selected), Talk listens, the count opens the first comment or talk, and Export, there when there is
  // something to export, copies everything at once, and Send, when the page names an address, opens them there; after either, Clear can empty the page for the next round. A selection is kept as soon as it is made, because tapping a button can clear it.
  var bar = document.createElement('div');
  bar.className = 'bs-bar';
  bar.hidden = true;
  bar.setAttribute('role', 'toolbar');
  bar.setAttribute('aria-label', 'Review mode');
  bar.innerHTML =
    '<span class="bs-heard" aria-live="polite"></span><span class="bs-others" hidden></span><button type="button" data-do="theirs" class="bs-issues" hidden></button>' +
    (own ? '<button type="button" data-do="mode" aria-label="Close review">×</button>' : '') +   // a button of the page's own closes it too
    '<button type="button" data-do="help" class="bs-ask" aria-label="What is this bar?">?</button>' +
    '<button type="button" data-do="add" class="bs-add">Note</button>' +
    '<button type="button" data-do="told" class="bs-while">OK</button>' +
    '<button type="button" data-do="talk" aria-label="Talk about the page while you read it">Talk</button>' +
    '<button type="button" data-do="next" class="bs-count"></button>' +
    '<button type="button" data-do="export">Export</button>' +
    (page.send ? '<button type="button" data-do="send">Send</button>' : '') +   // the page names where a review goes
    '<button type="button" data-do="clear" class="bs-clear">Clear</button>';
  host.appendChild(bar);
  movable(bar, 'bubble-star-bar', { x: 1, y: 1 }, '*');
  if (own) movable(toggle, 'bubble-star-bar', { x: 1, y: 1 }, '*');
  var pending = null;
  document.addEventListener('selectionchange', function () {
    if (!on) return;
    var sel = document.getSelection();
    if (talker.talking()) { pointAtSelection(sel); return; }
    if (sel.rangeCount && !sel.isCollapsed && ofPage(sel.getRangeAt(0).commonAncestorContainer)) {
      pending = describe(sel.getRangeAt(0));
    } else {
      setTimeout(function () { if (document.getSelection().isCollapsed) { pending = null; show(); } }, 400);
    }
    show();
  });
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var act = b.dataset.do;
    if (act === 'mode') setMode(!on);
    if (act === 'help') explain();
    if (act === 'next') { if (b.dataset.full) copyAll(bar.querySelector('[data-do="export"]')); else step(1); }
    if (act === 'theirs') select(theirs[0]);
    if (act === 'add') add();
    if (act === 'export') copyAll(b);
    if (act === 'send') sendAll();
    if (act === 'clear') { if (b.dataset.sure) clearAll(); else { b.dataset.sure = 'yes'; b.textContent = 'Clear all?'; } }
    if (act === 'talk') { if (talker.talking()) { talker.stop(); if (talker.listening()) told = ''; showTalk(); } else startTalk(); }
    if (act === 'told') { told = ''; bar.classList.remove('bs-deaf'); showTalk(); }
  });
  root.addEventListener('click', function (e) {   // a tap on marked words opens them, anywhere else closes
    if (!on || !ofPage(e.target) || talker.talking() || !document.getSelection().isCollapsed) return;
    var m = e.target.closest('mark.bs-mark');
    if (m) {
      var n = items().concat(theirs).find(function (x) { return x.id === m.dataset.id; });
      if (n) select(n);
    } else if (current >= 0 && !e.target.closest('a, button')) leave();
  });
  // What the count counts and the box goes through: the comments in the page's order, the talks, then what older revisions of the page left. Without
  // those a reader came here from the line of another page, which counts them, and saw nothing (Pietro, 2 January 2027).
  function items() { return notes.concat(talks, older); }
  var inIssues = false;   // the box shows one of theirs: ‹ and › go through those
  function listed() { return inIssues ? theirs : items(); }
  function mine() { return inIssues ? undefined : notes[current]; }   // the reader's own comment in the box, which can change
  function askIssues() {
    openComments(page, function (list) {
      if (!on || JSON.stringify(list.map(name)) === JSON.stringify(theirs.map(name))) return;
      function name(c) { return c.id + c.text; }
      if (inIssues) leave();
      theirs = list;
      var chosen = pending;   // the marks are drawn again, which takes a selection away
      if (document.getSelection().isCollapsed && !talker.talking()) drawAll(); else theirs.forEach(mark);
      pending = chosen;
      show();
    });
  }
  // the reader comes back from another tab, where a review may have become an issue
  document.addEventListener('visibilitychange', function () { if (on && document.visibilityState === 'visible') askIssues(); });
  function show() {
    var c = bar.querySelector('.bs-count'), spoken = items().filter(isTalk).length;
    var nothing = notes.every(empty) && !talks.length && !older.length;
    var exporting = full && !nothing && !copiedAll;   // once it is copied, the count is back, to open what takes the room
    c.textContent = exporting ? 'Storage full: export' : items().length;
    c.hidden = !exporting && !items().length;
    if (exporting) c.dataset.full = 'yes'; else delete c.dataset.full;
    c.setAttribute('aria-label', exporting ? 'Storage full: export' : [items().length - spoken && counted(items().length - spoken, 'comment'), spoken && counted(spoken, 'talk')].filter(Boolean).join(' and ') + ': open the first');
    bar.querySelectorAll('[data-do="export"], [data-do="send"]').forEach(function (b) { b.hidden = nothing; });
    var send = bar.querySelector('[data-do="send"]');
    if (send) send.textContent = nothing || unsent() ? 'Send' : 'Send again';
    showOthers(nothing || copiedAll);
    var clear = bar.querySelector('.bs-clear');
    clear.hidden = !copiedAll;
    clear.textContent = 'Clear';
    delete clear.dataset.sure;
    var add = bar.querySelector('.bs-add');
    add.textContent = pending ? 'Comment ✓' : 'Note';   // says what it will do: on the words, or on the page
    add.classList.toggle('bs-selected', !!pending);
    add.setAttribute('aria-label', pending ? 'Comment on the selected text' : 'Comment on the whole page');
    var others = bar.querySelector('.bs-issues');
    others.hidden = !theirs.length;
    others.textContent = counted(theirs.length, 'comment') + ' in open issues';
    sheet.querySelector('.bs-which').textContent = (current + 1) + ' of ' + listed().length;
    sheet.querySelectorAll('[data-do="prev"], [data-do="next"]').forEach(function (b) { b.disabled = listed().length < 2; });
  }

  // The comments a reader left on other pages of this site, and neither copied nor sent, are said in a line over the buttons, with a link to
  // the page of the latest: when this page has nothing of its own, and after Export or Send, when a reader may think that all is done.
  function elsewhere() {
    var found = {};
    try {
      Object.keys(localStorage).forEach(function (k) {
        [PREFIX, 'bubble-star-talks:'].forEach(function (start, i) {
          var name = k.slice(start.length, k.lastIndexOf('@v'));
          if (k.indexOf(start) !== 0 || name === page.page) return;
          var p = found[name] = found[name] || { count: 0, last: '', since: localStorage.getItem('bubble-star-copied:' + name) || '', sent: object(SENT + name), picked: object(PICKED + name), where: object(WHERE + name) };
          read(k).forEach(function (x) {
            if (!(i || !empty(x)) || !(x.at > p.since) || wasSent(p.sent, x) || wasSent(p.picked, x)) return;
            p.count++;
            if (x.at > p.last) p.last = x.at;
          });
        });
      });
    } catch (e) {}
    return Object.keys(found).map(function (name) { return found[name]; })
      .filter(function (p) { return p.count && /^\/(?!\/)/.test(p.where.path || ''); })   // one left before the address was kept has none until its page is opened
      .sort(function (a, b) { return a.last < b.last ? 1 : -1; });
  }
  function showOthers(may) {
    var line = bar.querySelector('.bs-others'), all = may ? elsewhere() : [];
    line.hidden = !all.length;
    bar.classList.toggle('bs-elsewhere', !!(all.length || theirs.length));
    line.textContent = '';
    if (!all.length) return;
    var named = all.length > 3 ? 2 : all.length, rest = all.slice(named).reduce(function (n, p) { return n + p.count; }, 0);
    all.slice(0, named).forEach(function (p, i) {   // every page by its name, unless they are many
      var a = document.createElement('a');
      a.href = p.where.path + '?review';
      a.textContent = p.where.title || p.where.path;
      line.append((i ? ', ' : 'Also waiting: ') + p.count + ' on ', a);
    });
    if (rest) line.append(', and ' + rest + ' on ' + (all.length - named) + ' other pages');
    if (page.kept) { var list = document.createElement('a'); list.href = page.kept; list.textContent = 'See them all'; line.append('. ', list); }
  }

  // part: talk
  // Talk, in the bar, listens while the reader scrolls and points at things (talk.js). The bar then shows the last words heard, and
  // Stop. A talk is kept like the comments, one list per page and version, and goes in the same export.
  var TALKS = 'bubble-star-talks:' + page.page + '@v', talks = read(TALKS + page.version), told = '', going = '';
  var talker = makeTalker({
    root: root,
    host: host,
    language: page.talkLanguage,
    where: function (el, y) {   // the last heading above this height, and the figure this is in
      var found = null;
      root.querySelectorAll('h2, h3').forEach(function (h) {
        if (!host.contains(h) && h.getClientRects().length && h.getBoundingClientRect().top <= y) found = h;
      });
      return place({ title: found ? found.textContent.trim() : '', id: found ? found.id : '' }, figureOf(el));
    },
    say: function (text, warn) { bar.querySelector('.bs-heard').textContent = text; bar.classList.toggle('bs-deaf', !!warn); },
    held: function (open, late) {
      if (late) told = 'The microphone went off after five minutes. If your next Talk hears nothing, close the browser and open the page again: what you said is kept.';
      showTalk();
    },
    change: function (t) { keepTalk(t); },
    before: function () { return talks.reduce(function (n, t) { return n + t.taps; }, 0); },
    done: function (t, problem) {
      if (t) keepTalk(t); else talks = talks.filter(function (x) { return x.at !== going; });   // every tap was taken back
      told = problem || '';
      bar.classList.toggle('bs-deaf', !!problem);
      showTalk(); show();
    }
  });
  function counted(n, what) { return n + ' ' + what + (n === 1 ? '' : 's'); }
  function keepTalk(t) {   // the talk that is going on takes its own place in the list
    copiedAll = false; going = t.at; here();
    talks = talks.filter(function (x) { return x.at !== t.at; }).concat([t]);
    try { localStorage.setItem(TALKS + page.version, JSON.stringify(talks)); full = false; } catch (e) { full = true; }
  }
  function removeTalk(t) {   // one talk, with its taps; the next one is new, also when this one was only paused
    if (t.at === going) { talker.forget(); going = ''; }
    talks = talks.filter(function (x) { return x.at !== t.at; });
    copiedAll = false;
    try { if (talks.length) localStorage.setItem(TALKS + page.version, JSON.stringify(talks)); else localStorage.removeItem(TALKS + page.version); full = false; } catch (e) { full = true; }
    leave(); showTalk();
  }
  function removeOld(x) {   // one that an older revision left, from the list of that revision
    var key = (isTalk(x) ? TALKS : PREFIX + page.page + '@v') + x.from;
    var left = read(key).filter(function (y) { return isTalk(x) ? y.at !== x.at : y.id !== x.id; });
    try { if (left.length) localStorage.setItem(key, JSON.stringify(left)); else localStorage.removeItem(key); } catch (e) {}
    older = older.filter(function (y) { return y !== x; });
    copiedAll = false;
    leave(); drawAll(); show();
  }
  function startTalk() {
    if (current >= 0) leave();
    var chosen = pending, sel = document.getSelection(), box = chosen && sel.rangeCount ? sel.getRangeAt(0).getBoundingClientRect() : null;
    told = '';
    bar.classList.remove('bs-deaf');
    document.getSelection().removeAllRanges();
    pending = null;
    talker.start();
    // words selected before Talk was pressed are the first thing pointed at
    if (chosen) talker.point('selected “' + flat(chosen.quote).trim() + '”', place(chosen.section, chosen.figure), box && box.width ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : null);
    showTalk();
  }
  var PAUSED = 'Paused. ', KEPT = 'What you said is kept. ', OFF = 'Closing the review turns the microphone off.';
  function showTalk() {
    var talking = talker.talking();
    bar.classList.toggle('bs-talking', talking || !!told);
    document.documentElement.classList.toggle('bs-pointing', talking);
    // Where the microphone stays on, the button says Pause, and a line over the buttons says what a pause is. There is no button
    // for the microphone: pressing it would only leave the next Talk without words.
    var paused = !talking && !told && talker.open();
    bar.classList.toggle('bs-paused', paused);
    if (paused) bar.querySelector('.bs-heard').textContent = PAUSED + (talks.some(function (t) { return t.at === going && /\S/.test(t.text); }) ? KEPT : '') + OFF;
    bar.querySelector('[data-do="talk"]').textContent = !talker.listening() ? 'Talk' : talker.keepsOpen ? 'Pause' : 'Stop';
    bar.querySelector('[data-do="talk"]').classList.toggle('bs-stop', talker.listening());
    bar.querySelector('[data-do="told"]').hidden = talking;
    if (told) bar.querySelector('.bs-heard').textContent = told;
  }
  var choosing = 0;
  function pointAtSelection(sel) {   // words selected while talking are pointed at, once the selection rests
    clearTimeout(choosing);
    if (!sel.rangeCount || sel.isCollapsed || !ofPage(sel.getRangeAt(0).commonAncestorContainer)) return;
    var d = describe(sel.getRangeAt(0)), at = sel.getRangeAt(0);
    if (d) choosing = setTimeout(function () {
      var b = at.getClientRects()[0] || at.getBoundingClientRect();
      talker.point('selected “' + flat(d.quote).trim() + '”', place(d.section, d.figure), { x: b.left + b.width / 2, y: b.top + b.height / 2 });
    }, 900);
  }
  function talkText(list) {
    var out = [];
    list.forEach(function (t, i) {
      out.push('## Talk ' + (i + 1) + ', ' + t.at.slice(0, 16).replace('T', ' ') + ' UTC, ' + t.lasted + ' long', '');
      if (t.from) out.push('From page revision ' + t.from + '.', '');
      out.push(t.text, '');
    });
    return out;
  }

  // part: sheet
  // The comment that is open is in a small box, at the top of what is in sight until it is moved, by
  // the line of buttons on it: ‹ and › for the comment before and after, Delete, and Done, which a tap
  // on the page does too. There is no Save and no Cancel: what is typed is kept as it is typed, and a
  // comment left empty is dropped. The words it is about stay in view under it, marked. There
  // are no kinds: to replace the words, the note says so ("Replace with: ..."), or "Remove". A
  // screenshot is pasted in the note, like text: the note is an editable box, so a phone offers
  // to paste an image there. While the sheet is open the page may not zoom.
  // A talk opens in the same box, after the comments: its words, as the export has them, to read and not to change.
  var viewport = document.querySelector('meta[name="viewport"]');
  var looseViewport = viewport ? viewport.content : '';
  function noZoom(yes) {
    if (viewport) viewport.content = yes ? looseViewport + ', maximum-scale=1' : looseViewport;
  }
  var sheet = document.createElement('div');
  sheet.className = 'bs-panel';
  sheet.hidden = true;
  sheet.innerHTML =
    '<div class="bs-head"><button type="button" data-do="prev" aria-label="Previous">‹</button>' +
    '<span class="bs-which" aria-live="polite"></span>' +
    '<button type="button" data-do="next" aria-label="Next">›</button>' +
    '<span class="bs-whole"></span>' +
    '<a class="bs-issue" target="_blank" rel="noopener" hidden></a>' +
    '<button type="button" data-do="delete" class="bs-danger">Delete</button>' +
    '<button type="button" data-do="done">Done</button></div>' +
    '<div class="bs-note" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Comment"' +
    ' data-placeholder="What should change, and why. To replace the words: Replace with: and the new text; ' +
    'to drop them: Remove. Paste a screenshot here too."></div>' +
    '<div class="bs-thumbs"></div>';
  host.appendChild(sheet);
  var noteBox = sheet.querySelector('.bs-note');
  var putSheet = movable(sheet, 'bubble-star-box', { x: 0.5, y: 0 }, '.bs-head');
  sheet.querySelector('.bs-head').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.do === 'prev') step(-1);
    if (b.dataset.do === 'next') step(1);
    var item = inIssues ? null : items()[current];
    if (b.dataset.do === 'delete' && item) {   // what has words in it goes at the second press
      if (!b.dataset.sure && (isTalk(item) || !empty(item))) { askDelete(true); return; }
      if (older.indexOf(item) >= 0) removeOld(item); else if (isTalk(item)) removeTalk(item); else remove(item);
    }
    if (b.dataset.do === 'done') leave();
  });
  function askDelete(sure) {
    var b = sheet.querySelector('.bs-danger'), item = listed()[current], what = item && isTalk(item) ? 'this talk' : 'this comment';
    if (sure) b.dataset.sure = 'yes'; else delete b.dataset.sure;
    b.textContent = sure ? 'Delete?' : 'Delete';
    b.setAttribute('aria-label', 'Delete ' + what + (sure ? '? Press again to delete it' : ''));
  }
  noteBox.addEventListener('focus', function () {   // the keyboard takes a moment to rise: follow it, then show the words
    var until = Date.now() + 700;
    (function follow() { putAll(); if (Date.now() < until) requestAnimationFrame(follow); else keepInView(); })();
  });
  function add() {
    var n = Object.assign({ text: '', quote: '', prefix: '', suffix: '', section: { title: '', id: '' } }, pending || {});
    n.id = 'c' + Date.now().toString(36);
    n.at = new Date().toISOString();
    notes.push(n);
    document.getSelection().removeAllRanges();
    pending = null;
    select(n);
    noteBox.focus({ preventScroll: true });
  }
  function select(n) {
    var was = mine();
    if (was && was !== n) drop(was);
    drawAll();
    inIssues = !!n.issue;
    current = listed().indexOf(n);
    var spoken = isTalk(n), old = older.indexOf(n) >= 0;
    root.querySelectorAll('mark.bs-current').forEach(function (m) { m.classList.remove('bs-current'); });
    var ms = root.querySelectorAll('mark.bs-mark[data-id="' + n.id + '"]');
    ms.forEach(function (m) { m.classList.add('bs-current'); });
    var link = sheet.querySelector('.bs-issue');
    link.hidden = !inIssues;
    sheet.querySelector('.bs-danger').hidden = inIssues;
    if (inIssues) { link.href = n.url; link.textContent = 'Issue ' + n.number + (n.answers ? ', ' + counted(n.answers, 'answer') : ''); }
    sheet.querySelector('.bs-whole').textContent = inIssues ? '@' + n.who : old ? (n.from ? 'revision ' + n.from : 'older revision') : spoken ? 'talk, ' + n.lasted : n.quote ? '' : 'whole page';
    askDelete(false);
    noteBox.contentEditable = spoken || old || inIssues ? 'false' : 'true';
    noteBox.setAttribute('aria-readonly', spoken || old || inIssues);
    noteBox.setAttribute('aria-label', spoken ? 'Talk' : 'Comment');
    noteBox.textContent = inIssues ? (ms.length ? '' : n.where + (n.quote ? ', on words that are no longer here: “' + n.quote + '”' : '') + '\n\n') + n.text : spoken ? n.text.replace(/^#+ /gm, '') : n.text || '';   // a heading of the export, without its signs
    thumbs();
    sheet.hidden = false;
    putSheet();
    noZoom(true);
    keepInView();
    show();
  }
  function step(d) {
    var all = listed();
    if (!all.length) return;
    var target = all[((current < 0 ? (d > 0 ? -1 : 0) : current) + d + all.length) % all.length];
    if (target !== all[current]) select(target);
  }
  function leave() {   // close the sheet; an empty comment goes
    var n = mine();
    current = -1;
    inIssues = false;
    sheet.hidden = true;
    noZoom(false);
    if (n) drop(n);
    root.querySelectorAll('mark.bs-current').forEach(function (m) { m.classList.remove('bs-current'); });
    show();
  }
  function empty(n) { return !(n.text || '').trim() && !(n.images || []).length; }
  function drop(n) { if (empty(n)) { notes = notes.filter(function (x) { return x !== n; }); save(); drawAll(); } }
  function remove(n) {
    notes = notes.filter(function (x) { return x !== n; });
    save();
    current = -1;
    sheet.hidden = true;
    noZoom(false);
    drawAll();
    show();
  }
  function keepInView() {   // the marked words, where the box and the keyboard do not cover them
    var m = root.querySelector('mark.bs-current'), v = window.visualViewport;
    if (!m || sheet.hidden) return;
    var top = v ? v.offsetTop : 0, bottom = top + (v ? v.height : window.innerHeight);
    var box = sheet.getBoundingClientRect(), words = m.getBoundingClientRect();
    if (box.top - top < bottom - box.bottom) top = box.bottom; else bottom = box.top;
    if (words.top >= top + 8 && words.bottom <= bottom - 8) return;
    window.scrollBy({ top: words.top - top - 24, behavior: 'smooth' });
  }
  noteBox.addEventListener('input', function () {
    var n = mine();
    if (!n) return;
    n.text = noteBox.innerText.trim();
    askDelete(false);
    save();
    show();
  });
  function thumbs() {
    var n = listed()[current], shots = (n && n.images) || [], old = older.indexOf(n) >= 0;
    var box = sheet.querySelector('.bs-thumbs');
    box.innerHTML = '';
    box.hidden = !shots.length;
    shots.forEach(function (src, i) {
      var t = document.createElement('div');
      t.className = 'bs-thumb';
      t.innerHTML = '<img alt="screenshot ' + (i + 1) + '"><button type="button" aria-label="Remove screenshot ' + (i + 1) + '">×</button>';
      t.querySelector('img').src = src;
      t.querySelector('img').addEventListener('click', function () { zoom(src); });
      t.querySelector('button').addEventListener('click', function () {
        shots.splice(i, 1);
        n.images = shots.length ? shots : undefined;
        save(); thumbs(); show();
      });
      if (old) t.querySelector('button').remove();
      box.appendChild(t);
    });
  }
  function shrink(blob, width, quality) {   // an image as a JPEG at most `width` pixels wide
    return new Promise(function (ok, ko) {
      var img = new Image(), url = URL.createObjectURL(blob);
      img.onload = function () {
        var k = Math.min(1, width / img.naturalWidth), c = document.createElement('canvas');
        c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        ok(c.toDataURL('image/jpeg', quality));
      };
      img.onerror = ko;
      img.src = url;
    });
  }
  noteBox.addEventListener('paste', function (e) {   // an image goes to the screenshots, text stays plain text
    e.preventDefault();
    var n = mine();
    var files = [].filter.call(e.clipboardData.files || [], function (f) { return /^image\//.test(f.type); });
    Promise.all(files.map(function (b) { return shrink(b, 900, 0.72); })).then(function (srcs) {
      if (!srcs.length || !n) return;
      n.images = (n.images || []).concat(srcs);
      save(); thumbs(); keepInView(); show();
    });
    var text = e.clipboardData.getData('text/plain');
    if (text) document.execCommand('insertText', false, text);
  });
  noteBox.addEventListener('drop', function (e) { e.preventDefault(); });   // no images inside the text

  // part: zoom
  // A tap on a screenshot shows it as large as the screen allows, with Copy image: an export is text
  // and only names the screenshots, so each is pasted after it.
  var lens = document.createElement('dialog');
  lens.className = 'bs-zoom';
  lens.innerHTML = '<button type="button" aria-label="Close">×</button><img alt="screenshot"><button type="button" class="bs-copy-image">Copy image</button>';
  host.appendChild(lens);
  lens.addEventListener('click', function () { lens.close(); });
  lens.querySelector('.bs-copy-image').hidden = !(navigator.clipboard && window.ClipboardItem);
  lens.querySelector('.bs-copy-image').addEventListener('click', function (e) {
    e.stopPropagation();
    var b = e.target, src = lens.querySelector('img').src;
    navigator.clipboard.write([new ClipboardItem({ 'image/png': png(src) })])
      .then(function () { say(b, 'Copied ✓'); }, function () { say(b, 'Blocked'); });
  });
  function say(button, word) {   // a button answers in its own place, for a moment
    var label = button.dataset.label || button.textContent;
    button.dataset.label = label;
    button.textContent = word;
    clearTimeout(button.saying);
    button.saying = setTimeout(function () { button.textContent = label; }, 2000);
  }
  function png(src) {   // the clipboard takes PNG images everywhere, JPEG not always
    return new Promise(function (ok, ko) {
      var img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        c.getContext('2d').drawImage(img, 0, 0);
        c.toBlob(ok, 'image/png');
      };
      img.onerror = ko;
      img.src = src;
    });
  }
  function zoom(src) { lens.querySelector('img').src = src; lens.showModal(); }

  // part: export
  // The comments as one text, for a person and for an agent: a title, a YAML block that says which
  // page, version and source they are on, then one Markdown section per comment, in page order.
  // A press on Export copies all of it, and nothing opens: the reader edits it where it is pasted.
  // The comments and talks of an older revision of the page that were never copied come along, each
  // with the revision it was made on. Only when the browser refuses to copy does the text open, to
  // be copied by hand.
  function yaml(s) { return JSON.stringify(String(s)); }   // a JSON string is a YAML string
  function flat(s) { return s.replace(/\s+/g, ' '); }
  function quoted(s) { return flat(s).trim(); }
  function shotName(i, k) { return 'review-' + (page.version ? 'r' + page.version + '-' : '') + (i + 1) + '-' + (k + 1) + '.jpg'; }
  function place(section, figure) {   // 'In “The memory” (#the-memory), section 2.1, figure 3'
    var number = section ? sectionNumber(section.id) : '';
    return (section && section.title ? 'In “' + section.title + '”' + (section.id ? ' (#' + section.id + ')' : '') : 'At the top') +
      (number ? ', section ' + number : '') + (figure ? ', figure ' + figure : '');
  }
  // in an issue the title leads back to the page; a page on a disk has no address that anybody else can open
  function linked(title) {
    if (!/^https?:$/.test(location.protocol)) return '“' + title + '”';
    return '[“' + title.replace(/[\\[\]]/g, '\\$&') + '”](' + (location.origin + location.pathname).replace(/\(/g, '%28').replace(/\)/g, '%29') + ')';
  }
  var inText = [];   // the pictures of the last text made: [{ name, data }], as the text calls them
  function exportText(list, spoken, before) {
    inText = [];
    // a chat shows a pasted text as Markdown: a yaml fence is a tidy box under the title.
    var out = ['# Review of ' + linked(page.title) + (page.version ? ', page revision ' + page.version : ''), '',
      '```yaml',
      'format: bubble-star/1',
      'title: ' + yaml(page.title),
      'page: ' + yaml(location.origin + location.pathname),
      'exported: ' + yaml(new Date().toISOString()),
      'comments: ' + list.length,
      'talks: ' + spoken.length].concat(before ? ['sent_before: ' + before] : [], [   // how many more an earlier Send had
      'made_with: ' + yaml('Bubble Star ' + VERSION + (BUILD.commit ? ', commit ' + BUILD.commit : ''))]);
    // only what the page said of itself, before the date
    ['commit', 'version', 'source'].forEach(function (name) { if (page[name]) out.splice(6, 0, name + ': ' + yaml(page[name])); });
    out.push('```', '');
    list.forEach(function (n, i) {
      var where = n.quote ? place(n.section, n.figure) : 'On the whole page';
      out.push('## ' + (i + 1) + '. ' + where, '');
      if (n.from) out.push('From page revision ' + n.from + (n.commit ? ' (commit ' + n.commit + ')' : '') + '.', '');
      if (n.quote) {
        out.push('> ' + quoted(n.quote), '');
        out.push('Around it: “…' + flat(n.prefix) + '⟦' + flat(n.quote) + '⟧' + flat(n.suffix) + '…”', '');
        if (n.found === false) out.push('(Not found on the page any more.)', '');
      }
      if (n.text) out.push(n.text, '');
      if (n.images) out.push('Screenshots: ' + n.images.map(function (src, k) { inText.push({ name: shotName(i, k), data: src }); return shotName(i, k); }).join(', '), '');
    });
    return out.concat(talkText(spoken)).join('\n');
  }
  var COPIED = 'bubble-star-copied:' + page.page;   // when the last export of this page was copied
  function waiting() {
    // what older revisions of this page left in this browser and no export has copied yet, the
    // newest revision first: [{ version, notes, talks }]
    var since = '', found = {}, picked = object(PICKED + page.page);
    try {
      since = localStorage.getItem(COPIED) || '';
      Object.keys(localStorage).forEach(function (k) {
        [PREFIX + page.page + '@v', TALKS].forEach(function (start, i) {
          var v = k.slice(start.length);
          if (k.indexOf(start) !== 0 || v === page.version) return;
          var fresh = read(k).filter(function (x) { return x.at > since && (i || !empty(x)) && !wasSent(picked, x); });
          fresh.forEach(function (x) { x.from = v; });
          if (!fresh.length) return;
          found[v] = found[v] || { version: v, notes: [], talks: [] };
          found[v][i ? 'talks' : 'notes'] = fresh;
        });
      });
    } catch (e) {}
    return Object.keys(found).map(function (v) { return found[v]; })
      .sort(function (a, b) { return (parseInt(b.version, 10) || 0) - (parseInt(a.version, 10) || 0); });
  }
  function findOlder() {
    older = waiting().reduce(function (all, old) { return all.concat(old.notes, old.talks); }, []);
  }
  function unsent() { return items().filter(function (x) { return !wasSent(sentMarks, x); }).length; }
  function wholeReview(only) {   // everything not yet copied, as one text; or only what was not sent yet
    if (current >= 0) leave();
    findOlder();   // again: another tab may have left some, or copied them
    var idx = textIndex(), list = notes.slice(), spoken = talks.slice();
    older.forEach(function (x) {
      if (isTalk(x)) { spoken.push(x); return; }
      if (x.quote) x.found = !!locate(x, idx);
      list.push(x);
    });
    if (!only) return exportText(list, spoken);
    function isNew(x) { return !wasSent(sentMarks, x); }
    var some = list.filter(isNew), said = spoken.filter(isNew);
    return exportText(some, said, list.length + spoken.length - some.length - said.length);
  }
  // Send opens the address of data-send in a new tab, with the review in it. Bubble Star itself sends nothing: the reader
  // sees the text there, signs in there, and presses the button that makes it public. Two kinds of address are known:
  //   a new issue on GitHub (…/issues/new), which takes the title and the text after the ?, up to a limit;
  //   any other, such as pan-pan, which gets them after the #. A browser never sends that part to a server: the page there reads it.
  // Nobody tells this page whether the review was sent in the end, so nothing here is deleted. The next Send has only what is new since
  // this one, and when nothing is new the button says Send again, and sends everything once more.
  //
  // GitHub's limit, measured on 31 December 2026. Signed in, an address can have 8,195 characters. A reader who is not signed in goes through
  // the page that signs them in, which gets the address encoded once more and forgets it when that is longer than 7,680.
  // Nobody here knows which reader this is, so the second limit holds. A space costs one character as + and five as %20, so what may
  // stand in an address as it is does.
  var ON_GITHUB = 7680;
  function brief(value) {
    return encodeURIComponent(value).replace(/%20/g, '+').replace(/%(3A|2F|2C|40|3F)/g, function (c) { return decodeURIComponent(c); });
  }
  function toPanPan(address) { return /\/send\/[a-z0-9-]+\/?$/.test(address); }   // pan-pan's page for reviews: …/send/SITE/
  function toGitHub(address) { return /\/issues\/new\/?(\?|$)/.test(address); }
  function sendAll() {
    var only = unsent() > 0, text = wholeReview(only), to = page.send, pictures = 0, title = 'Review of “' + page.title + '”', shots = inText;
    pictures = shots.length;
    if (toGitHub(to)) {
      var start = to + (to.indexOf('?') < 0 ? '?' : '&') + 'title=' + brief(title) + '&body=', whole = start + brief(text);
      if (encodeURIComponent(whole).length > ON_GITHUB) {
        toClipboard(text, function () { first(start + brief('(Paste your review here, in place of this line.)'), true, pictures); });
        return;
      }
      to = whole;
    } else to += '#title=' + encodeURIComponent(title) + '&review=' + encodeURIComponent(text);
    if (pictures && toPanPan(page.send)) { withPictures(to + '&pictures=' + pictures, shots); return; }
    if (pictures) { first(to, false, pictures); return; }
    var a = document.createElement('a');
    a.href = to; a.target = '_blank'; a.rel = 'noopener';
    a.click();
    sent();
  }
  function sent() {
    items().forEach(function (x) { sentMarks[x.id || x.at] = sign(x); });
    try { localStorage.setItem(SENT + page.page, JSON.stringify(sentMarks)); } catch (e) {}
    if (going) { talker.forget(); going = ''; }   // the next talk is a new one, or the words just sent would go twice
    copiedAll = true;   // Clear appears
    forgetIssues(page);   // it may be an issue soon: coming back to this tab asks again
    show(); showTalk();
  }
  // pan-pan takes the pictures too. No address can hold them, so its page, once it is open, says that it is ready, and gets them in a message that
  // only its own address can read. When it has not asked for them by the time the reader comes back (an older pan-pan), the window says what to do.
  function withPictures(to, shots) {
    var tab = window.open(to, '_blank'), origin = new URL(to, location.href).origin, given = false;
    if (!tab) { first(to.replace(/&pictures=\d+$/, ''), false, shots.length); return; }   // the browser opens no tab by itself: the window has a link
    function hear(e) {
      if (e.source !== tab || e.origin !== origin || !e.data || e.data.panpan !== 'ready for pictures') return;
      given = true;
      tab.postMessage({ pictures: shots }, origin);
    }
    function back() {
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange', back);
      setTimeout(function () { if (!given) first('', false, shots.length); }, 1500);   // a phone may have held the message until now
    }
    window.addEventListener('message', hear);
    document.addEventListener('visibilitychange', back);
    sent();
  }
  // What the reader has to paste is said in a window before anything opens: a review that is too long, which is copied by now, and the
  // pictures, which no address can hold. Pietro sent one, and his issue had only its name (2 January 2027).
  function first(to, tooLong, pictures) {
    var one = pictures === 1;
    long.querySelector('.bs-where').textContent = tooLong ? 'A long review' : one ? 'Your picture is not sent' : 'Your pictures are not sent';
    long.querySelector('.bs-too-long').hidden = !tooLong;
    long.querySelector('.bs-pictures').hidden = !pictures;
    long.querySelector('.bs-pictures').textContent = (tooLong ? (one ? 'Your picture is' : 'Your ' + pictures + ' pictures are') + ' not in it. ' : 'Send takes only the text. ') +
      'Once the review is sent, come back here, press ' + (one ? 'the picture' : 'each picture') + ' in your comment, then Copy image, and paste it ' + (toGitHub(page.send) || toPanPan(page.send) ? 'into the issue.' : 'there.');
    long.querySelector('a').hidden = !to;   // it was sent already, without them
    long.querySelector('.bs-actions button').textContent = to ? 'Not now' : 'Close';
    long.querySelector('a').textContent = tooLong ? 'Open the issue' : 'Send the text';
    long.querySelector('a').href = to;
    long.showModal();
  }
  function copyAll(button) {
    toClipboard(wholeReview(), function () {
      try { localStorage.setItem(COPIED, new Date().toISOString()); } catch (e) {}
      findOlder();   // they are copied now, and the page does not count them again
      copiedAll = true;
      drawAll(); show();
      say(button, 'Copied ✓');
    });
  }
  function toClipboard(text, done) {
    function byHand() {   // no clipboard here (a page inside another may have none): the old way, then the text itself
      area.value = text;
      box.showModal();
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      if (ok) { box.close(); done(); }
    }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, byHand); else byHand();
  }
  function clearAll() {   // every comment and talk on this page, those of older revisions too
    if (current >= 0) leave();
    notes = []; talks = []; older = [];
    talker.forget();
    talks = [];   // stopping it may have kept it once more
    try {
      Object.keys(localStorage).forEach(function (k) {
        if (k.indexOf(PREFIX + page.page + '@v') === 0 || k.indexOf(TALKS) === 0) localStorage.removeItem(k);
      });
    } catch (e) {}
    sentMarks = {};
    try { [SENT, PICKED].forEach(function (k) { localStorage.removeItem(k + page.page); }); } catch (e) {}
    full = false; copiedAll = false;
    drawAll(); show(); showTalk();
  }
  var box = document.createElement('dialog');
  box.className = 'bs-sheet bs-export';
  box.innerHTML = '<form method="dialog"><p class="bs-where">This browser did not let the page copy. Copy the text from here.</p>' +
    '<textarea rows="12" spellcheck="false" readonly></textarea><div class="bs-actions"><button class="bs-save">Close</button></div></form>';
  host.appendChild(box);
  var area = box.querySelector('textarea');
  var long = document.createElement('dialog');
  long.className = 'bs-sheet bs-long';
  long.setAttribute('aria-label', 'Before you send');
  long.innerHTML = '<form method="dialog"><p class="bs-where"></p>' +
    '<p class="bs-too-long">Your review is too long to travel in a link to GitHub, so <b>it has been copied</b>. Open the new issue and paste it there, in place of the line you find.</p><p class="bs-pictures"></p>' +
    '<div class="bs-actions"><button>Not now</button><a class="bs-go" target="_blank" rel="noopener">Open the issue</a></div></form>';
  host.appendChild(long);
  long.querySelector('a').addEventListener('click', function () { long.close(); sent(); });

  // part: help
  // A small window says what the bar is for. It opens by itself the first time a review is opened in
  // this browser, on any page of the site, and after that only from the ? in the bar.
  var HELPED = 'bubble-star-explained', known = false;
  var help = document.createElement('dialog');
  help.className = 'bs-sheet bs-help';
  help.setAttribute('aria-label', 'Bubble Star');
  help.innerHTML = '<form method="dialog"><p class="bs-where bs-name">' + STAR + 'Bubble Star</p>' +
    '<p>This is how you comment on a page. With the small bar you can tell the author what you think while you read. Nothing on the page changes for other readers, and nobody sees your comments until you send them.</p>' +
    '<ul><li><b>Note</b>: write a comment. Select some words first to comment on them.</li>' +
    '<li><b>Talk</b>: say what you think, and tap what you are talking about.</li>' +
    '<li><b>Export</b>: copy all your comments, to send them. It appears after your first one.</li>' +
    (page.send ? '<li><b>Send</b>: ' + (toGitHub(page.send) ?
      'open a new issue on GitHub with your comments in it. You read it there and submit it, with your GitHub account.' :
      toPanPan(page.send) ? 'open your comments in a new tab. You read them there, sign in with GitHub, and send them: they become a public issue on GitHub.' :
      'open them in a new tab, where you can read them once more and send them to the author.') + '</li>' : '') + '</ul>' +
    '<p>You can drag the bar out of the way.</p>' +
    '<p class="bs-build"></p>' +
    '<div class="bs-actions"><a target="_blank" rel="noopener">How it works</a><button class="bs-save">Got it</button></div></form>';
  host.appendChild(help);
  if (page.help !== 'none') help.querySelector('.bs-actions a').href = page.help; else help.querySelector('.bs-actions a').remove();
  // which Bubble Star this is, because a browser may keep an older one for some minutes
  var build = help.querySelector('.bs-build');
  build.textContent = 'Version ' + VERSION;
  if (BUILD.commit) {
    var commit = document.createElement('a');
    commit.href = 'https://github.com/pietroppeter/bubble-star/commit/' + BUILD.commit; commit.target = '_blank'; commit.rel = 'noopener';
    commit.textContent = 'commit ' + BUILD.commit;
    build.append(', ', commit, ', ' + new Date(BUILD.at).toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }));
  }
  help.addEventListener('click', function (e) { if (e.target === help) help.close(); });   // beside the window
  function explained() {
    try { return known || localStorage.getItem(HELPED) === '1'; } catch (e) { return known; }
  }
  function explain() {
    known = true;
    try { localStorage.setItem(HELPED, '1'); } catch (e) {}
    help.showModal();
  }

  findOlder();
  if (items().length) here();   // left here before the address was kept
  var wasOn = false;
  try { wasOn = localStorage.getItem(MODE) === '1'; } catch (e) {}
  if (new URLSearchParams(location.search).has('review')) wasOn = true;   // a link to page/?review opens the review
  setMode(wasOn);
}

// The settings, and the start. Everything is optional: they are attributes of the script tag.
//   data-page       the key the comments are kept under in the browser; without it, the page's path
//   data-title      the page's title in the export; without it, the document's
//   data-source     the file the page is made from, for whoever changes it
//   data-version, data-commit, data-updated   the page's revision, the commit it was built from and its day
//   data-library    what the page was written for, such as "narry 0.3.1"
//   data-talk-language   what Talk listens for, such as "it-IT"; without it, "en-US"
//   data-old-page   the key of the page's comments in the review mode before Bubble Star (nimib-review), to bring them along
//   data-root       a selector: the element that holds the text; without it, <main>, or else the whole body
//   data-help       the page the ? window links to; "none" for no link
//   data-kept       the page that lists what the browser keeps (docs/kept.nim), on the same domain: the line about other pages links it
//   data-send       where a review goes: a new issue on GitHub (https://github.com/OWNER/REPO/issues/new) or a pan-pan server; adds the button Send
//   data-issues     the repository on GitHub, OWNER/REPO, whose open issues hold reviews: the comments about this page are shown on it
//   data-button     "none": no bubble that floats, on a page without a button of its own
var tag = document.currentScript, page = {};
Object.keys(tag ? tag.dataset : {}).forEach(function (k) { page[k] = tag.dataset[k]; });
page.page = page.page || location.pathname.replace(/index\.html$/, '');
page.version = page.version || '';
page.help = page.help || 'https://pietroppeter.github.io/bubble-star/how-to-review/';

function begin() {
  if (document.getElementById('bubble-star')) return;   // the script is on the page twice
  page.title = page.title || document.title || location.pathname;
  // what Bubble Star draws is in one element of its own, which its styles keep apart from the page's
  var host = document.createElement('div');
  host.id = 'bubble-star';
  host.setAttribute('data-no-talk', '');
  document.body.appendChild(host);
  var style = document.createElement('style');
  style.textContent = STYLE;
  document.head.appendChild(style);
  var root = (page.root && document.querySelector(page.root)) || document.querySelector('main') || document.body;
  review(root, host);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', begin); else begin();
})();
