---
title: It works without pan-pan
status: accepted
date: 2 January 2027
---
## Context

[pan-pan](https://github.com/pietroppeter/panpan) is a server that carries reviews from a page to its author. Once it could open an issue for a reader, each new thing could be built in Bubble Star, for every site, or in pan-pan, for the sites that have a server.

## Decision

Pietro, 2 January 2027: Bubble Star works without pan-pan too, and pan-pan adds better workflows.

So what a reader or an author needs is built first in a way that asks for no server: *Export* copies the review, and *Send* can open GitHub's own form. pan-pan makes the same thing easier, such as a longer review that needs no pasting. Its page for a review also offers GitHub's own form, for a reader who does not want to sign in there.

## Consequences

The open comments of a page (step *Show the open comments of a page*) are read from GitHub by the browser, and not through pan-pan.
