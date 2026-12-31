---
title: Send opens another page, with the review in its address
status: proposed
date: 31 December 2026
---
## Context

Pietro chose how a reader of narry sends a review: the reader signs in with GitHub, and the review becomes a public issue. He wants as little effort as possible for the reader. Decision 0005 says that Bubble Star sends nothing by itself.

Bubble Star runs on a page of any site, and a sign-in belongs to one site. If the button sent the review from where it is, the server would have to accept requests from other sites, and browsers such as Safari block the cookie that says who is signed in there.

## Decision

*Send* opens the address in `data-send` in a new tab, with the title and the text in it. The reader signs in there, reads the review once more, and sends it. Two kinds of address are known. A new issue on GitHub gets them after the `?`, as GitHub's own form expects. Any other address gets them after the `#`, a part of the address that a browser does not send to the server.

## Consequences

- Bubble Star still makes no request, and *Export* stays.
- A page can use GitHub's form with no server. A review of about 4,500 characters fits in the address. A longer one is copied, and a window asks the reader to paste it. (Measured on 31 December 2026: GitHub accepts 8,195 characters, but for a reader who is not signed in it forgets the text when the address, encoded once more, is longer than 7,680.) A server such as pan-pan does not have that limit, because it reads the part after the `#` in the browser.
- The reader sees the text before it becomes public.
- Bubble Star does not know whether the review was sent. It keeps the comments until the reader presses *Clear*, and the next export has them again.

The other way is a request straight from the page to the server. It would save the second tab, and it needs a sign-in that works across sites.
