---
title: On a page without a button of its own, the bubble floats
status: proposed
date: 31 December 2026
---
## Context

On narry nothing floats over a page that is not being reviewed, because the button is in the header of every page. A page that only loads the script has no such place.

## Decision

The bubble floats in the bottom right corner, and a reader can drag it. A button of the page with the attribute `data-bubble-star` replaces it, and `data-button="none"` leaves it out.

The other way was to show nothing until the author writes a button. Then one line of HTML would not be enough to try it.

## Consequences

Authors who want a page without anything floating have to add a button, or one attribute.
