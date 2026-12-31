---
title: A JavaScript library, documented like its sister projects, with less
status: accepted
date: 31 December 2026
---
## Context

Pietro's projects with coding agents share a way of working he calls operetta: a site of nimib pages, a roadmap, decision records, a devlog with a post for each step, and working rules for the agents. narry has the fullest version. Bubble Star is much smaller, and it is written in JavaScript.

Pietro asked for a JavaScript library whose documentation is in operetta's style, "but a little bit more minimal".

## Decision

- The library is JavaScript. Nim is only for the pages and for `bubble_star.nim`, the few lines that put Bubble Star on a nimib page.
- The site has seven pages: home, *Use it*, *How a review works*, the roadmap with the ideas, the decisions, the devlog and the working rules.
- Left out from narry's stage: phases with a plan and a milestone, side quests, the log of human decisions, the pages *Effort*, *Weight* and *Changelog*, and a page for the look.

## Consequences

A part that was left out can come from narry when it is needed.
