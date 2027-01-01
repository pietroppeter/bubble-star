---
title: On an iPhone the microphone stays on during a pause
status: proposed
date: 1 January 2027
---
## Context

On an iPhone the first talk works. After *Stop*, every later *Talk* starts the microphone and gets no words ([WebKit bug 321436](https://bugs.webkit.org/show_bug.cgi?id=321436)). Pietro tried five ways with `docs/mic-test.html`, in Safari and in Arc. Only one heard him again: a microphone that is never closed. A spoken word first, and a reload of the page, did not help.

## Decision

On an iPhone or iPad, *Stop* leaves the microphone open. What is said during the pause is thrown away. The button says *Pause* in place of *Stop*, and a line over the buttons says that the page is not writing and that closing the review turns the microphone off. A pause of five minutes turns it off too, and the bar says so. Other ways were tried or weighed: a button *Mic on* beside *Talk* confused Pietro, who tried it on 1 January 2027. It could be read as a state or as an order, and pressing it only left the next *Talk* without words. Other devices close the microphone at *Stop*, as before.

The other way is to close it at *Stop* and tell the reader that only one talk is possible.

## Consequences

The phone shows its own sign that the microphone is in use during a pause, and the browser goes on turning speech into words, which the page does not keep. The language is chosen before the first talk, because another language needs another start. When Safari is repaired, this can go.
