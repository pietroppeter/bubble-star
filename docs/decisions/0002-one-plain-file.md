---
title: One file, in the page itself, with nothing to install
status: proposed
date: 31 December 2026
---
## Context

A page can get Bubble Star in several ways: a script tag, an npm package that a build tool includes, or a browser extension. What it draws can live in the page's own document or in a shadow root, which is a part of the page that the page's styles cannot reach.

## Decision

- `bubble-star.js` holds everything: the script, the styles and the drawing. `tools/build.mjs` joins it from the files of `src/`, and the result is committed, so anybody can copy it.
- It has no dependencies, and it is written in the JavaScript that browsers read without a build step.
- What it draws is inside one element, `#bubble-star`, in the page's own document. A style rule sets everything in that element back to the browser's own styles, so the page's styles do not reach it unless they are marked `!important`.

A shadow root would keep out those styles too. It was not used because the comment's box, where text and screenshots are pasted, works on an iPhone today, and a shadow root changes how a browser reports the selection there. That was not tried.

## Consequences

The marks on commented words are in the page's text, so an application that redraws its page would lose them.
