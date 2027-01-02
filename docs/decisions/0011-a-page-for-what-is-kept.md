---
title: A page lists what the browser keeps
status: accepted
date: 2 January 2027
---
## Context

The bar said that two comments waited on a page, and the page seemed to have none: they were on an older revision of it. Pietro asked on 2 January 2027 for a page that helps to understand what is stored in the browser, and to select and copy comments there.

## Decision

The page *What this browser keeps* lists every comment and talk of the sites at its own address, also those of the review mode before Bubble Star. A reader selects some, and copies them as one text or deletes them. What was copied there has a mark of its own in the browser, one for each comment, so that the bar no longer counts it as waiting. A site names the page with `data-kept`, and the bar links it.

Pietro saw a preview and said yes on 2 January 2027.

It is a page, with a program of its own, and not a part of `bubble-star.js`: few readers need it, and every page would have to load it.

## Consequences

A browser keeps the comments of each domain apart, so a site on another domain needs its own copy of the page. The program of the page writes the same text as *Export*, in code of its own: `tests/kept.mjs` compares the two.
