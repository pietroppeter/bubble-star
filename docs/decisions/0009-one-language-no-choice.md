---
title: Talk listens for one language, and nobody chooses it
status: accepted
date: 1 January 2027
---
## Context

A button in the bar, EN or IT, changed the language while *Talk* listened. On an iPhone the microphone is never closed (decision 0008), so the language could not change there, and *Talk* asked for it before each first talk. Pietro found that this added a lot of overhead, and asked whether the choice was needed, since the microphone might understand any language.

`docs/talk-test.html` asked his iPhone. The page named no language, and the browser was set to Italian. An English sentence came out right. The Italian one, *Le mattonelle verdi sono troppo piccole sul mio telefono*, became *Liton Levidi Tropico from Teléfono*. So the browser listened for one language and did not recognise the other. This was one try, on one phone.

## Decision

*Talk* starts at the first press and listens for English. There is no button and no question about the language. The page's author can set another one with `data-talk-language`, for every reader of the page. Pietro chose this on 1 January 2027.

The other ways were English with a choice of Italian in the window behind **?**, and the question as it was.

## Consequences

A reader who speaks Italian on a page set to English gets wrong words, and the bar does not say why. The page *How a review works* says it. The setting `data-talk-languages`, which listed several, is not read any more: a page that still has it listens for English. If somebody misses the choice, the window behind **?** is the place for it.
