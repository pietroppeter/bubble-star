## devlog: 31 Dec 2026 | narry uses it | The pages where Bubble Star began now load it from this repository, and the open bubble takes the colours of the site.
import nimib
import ../blocks

nbInit
nb.usePost()

nbText: """
## What changed for narry

Bubble Star is a button, a speech bubble with a star in it. It opens a review of the page you are reading: you comment on the page in writing or by voice, and then *Export* copies all your comments as one text.

It began on the pages of [narry](https://pietroppeter.github.io/narry/), a library for arrays in Nim. When it moved to a repository of its own, narry's pages kept a copy of the code. On the evening of 31 December Pietro, the author of both, asked that narry use Bubble Star "directly from here".

narry's pages are built with [nimib](https://github.com/pietroppeter/nimib), and the build fetches the projects it needs, each at one exact commit named in a list. Bubble Star is now one of them. The build takes `bubble-star.js` from it and writes it once beside the pages, so the site still loads nothing from another address. narry deleted its own copy of the code.

A change to Bubble Star does not reach narry by itself. Somebody moves the commit in the list, and narry's own check runs: it opens five pages at the size of a phone, writes a comment, exports it and closes the review.

## The colours of the open bubble

In narry's header the bubble stands between other icons. Pietro noticed that it looked blacker than they do, and that a black square appeared behind it while a review was open. He asked for something that uses the colours of the site, and that every site can set.

The bubble now has the colour of the button it is in, so it is as grey as its neighbours. We think the black came from the phone: a browser on a phone can keep the style for "the mouse is over it" on the last thing that was pressed. narry now uses that style only on devices with a mouse. We have not seen the black ourselves, so only a try on his phone can tell.

While a review is open, the bubble is filled. We drew four ways to do it in narry's purple and blue, and he chose the first: the whole bubble is purple, and the star in it has the colour of the page behind. Three variables set the colours:

```css
:root {
  --bubble-star-open: #8e3a93;       /* the inside */
  --bubble-star-open-star: #f3f2ee;  /* the star */
  --bubble-star-open-line: #8e3a93;  /* the outline, the same as the inside when it is left out */
}
```

A site that sets none of them gets the colour it already gave to the numbered squares: when a reader talks about a page and taps something, a square stays there. On this site the open bubble is yellow with a dark outline.

## The comments already written

The browser keeps comments under a name, and Bubble Star uses other names than narry's old copy did. A comment that a reader had written and not yet copied would have disappeared from the page. So the script tag has a new attribute, `data-old-page`, where a site writes the old name of the page. On the first visit after the change, Bubble Star copies what it finds under the old name to the new one. It does not delete the old comments, because a browser keeps one storage for each domain: all the sites under `pietroppeter.github.io` share it, and another of them may still use the same old name.

## What was checked

The tests open the pages in Chromium at the size of a phone, in light and in dark. They compare the colours of the bubble with those of the icon beside it, before and after a press, and check that an old comment is copied, and that it does not come back after the reader deletes it.

Nobody has tried it on an iPhone yet, nor with a real voice.

## What comes next

Pietro tries it on narry with his phone. After that comes the first release, 0.1.0, if he agrees. The other sites that have an older copy follow one at a time: the [roadmap](../../roadmap/) lists them.
"""

nbSave
