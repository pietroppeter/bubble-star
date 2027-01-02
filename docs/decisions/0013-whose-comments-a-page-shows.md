---
title: A page shows the comments its author let in
status: proposed
date: 2 January 2027
---
## Context

With `data-issues`, the comments in a repository's open issues appear on the page they are about. Anybody with an account can open an issue, so without a rule anybody could put words on somebody else's page. pan-pan opens each issue in the name of the repository's owner, so the name on the issue does not say who wrote the review.

## Decision

A review is shown when a member of the repository wrote it, or when its issue has the label `on-page`, which only members can give. For a review that came through pan-pan, the writer is the one named in its first line.

The other way is to show every review at once, and to close an issue that should not be there. It asks less of the author, and a page could show an insult until somebody notices.

## Consequences

An author who wants a reader's comment on the page gives its issue the label. The browser reads the issues itself, when a review is opened: it is the only request that Bubble Star makes.
