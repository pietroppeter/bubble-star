---
title: A second Send has only what is new
status: accepted
date: 1 January 2027
---
## Context

A review of the steps of the bar found that whoever pressed *Send*, wrote one more comment and pressed *Send* again opened a second issue that had the first comments too. The author then had to find what was new.

## Decision

*Send* remembers in the browser what it has opened, with a sign of each comment's words. The next *Send* has what is new or changed since, and the line `sent_before` says how many it leaves out. When nothing is new the button says *Send again* and sends everything. *Export* copies everything, as before. A talk that was sent is closed: the next one is a new talk. Pietro said yes on 1 January 2027.

The other way is to delete what was sent. But nobody tells the page whether the reader submitted the issue, so their words could be lost.

## Consequences

A reader who opens the issue and does not submit it, then writes more, sends only the new part. *Send again*, or *Export*, has the rest.
