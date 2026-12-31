---
title: The export has its own name, bubble-star/1
status: proposed
date: 31 December 2026
---
## Context

The review mode's export starts with `format: nimib-review/6`, and the skills that tell a coding agent how to read it look for that name. Bubble Star works on pages that have nothing to do with nimib.

## Decision

- The export says `format: bubble-star/1`. It differs from `nimib-review/6` in two ways: `source`, `version` and `commit` are there only when the page gives them, and `made_with` names the version of Bubble Star.
- What the browser keeps has new names too, with the path of the page in them. All the sites of one GitHub account share one storage, and with the old names two sites that both have a `docs/index.nim` could read each other's comments.

## Consequences

- A repository that moves to Bubble Star takes the skill `bubble-star-review` with it.
- Comments written with the old review mode and never exported are not found by Bubble Star. They have to be exported before a site moves.
