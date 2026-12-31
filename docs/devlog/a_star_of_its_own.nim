## devlog: 31 Dec 2026 | A star of its own | The review mode of narry's pages becomes one JavaScript file that works on any page.
import nimib
import ../blocks

nbInit
nb.usePost()

nbText: """
## Where it comes from

Pietro reads on a phone the pages that coding agents write for him. In November 2026 the site of [tabelline](https://github.com/pietroppeter/tabelline), his library for tables in Nim, got a [review mode](https://pietroppeter.github.io/tabelline/devlog/review-mode/): he selects some words, writes a comment, and at the end copies all the comments and pastes them in a chat, where an agent applies them.

At the end of December the site of [narry](https://github.com/pietroppeter/narry), a library for arrays, added [Talk](https://pietroppeter.github.io/narry/devlog/talk-about-a-page/): he speaks while he scrolls, taps what he means, and the page writes it all down.

Both projects made their pages with [nimib](https://github.com/pietroppeter/nimib), which turns Nim programs into web pages, and each site had its own copy of the review mode. By 31 December five repositories had one, and most were out of date. That morning Pietro named the thing Bubble Star, after the drawing on its button, and asked for a repository of its own, so that it can be on every page, "even for stuff that is not nimib".

## What had to change

The review mode was already plain JavaScript without dependencies. Four things tied it to the pages it was made for.

**The settings.** A Nim program wrote them into each page: the page's name, its source file, its revision. Now they are attributes of the script tag, and all are optional. A page without a revision simply has none, and its export leaves the line out.

**The styles.** The bar used the colours of narry's site, and any style of the page could change the bar. We wrote a test page whose styles make every button red and 40 pixels tall and put a green dotted border around everything. Bubble Star now draws everything inside one element, and a rule sets that element's contents back to the browser's own styles:

```css
#bubble-star :not(svg, svg *) { all: revert; box-sizing: border-box; }
```

In CSS a rule that names an `id` wins over one that names only tags or classes. So this rule wins over the page's rule for red buttons, and the buttons of the bar keep their own look. A style marked `!important` would still change them.

**The place of the button.** narry has a header that stays in sight, with the button in it. A page that only loads the script has no such place, so there the bubble floats in a corner until the page gives it a button.

**The text.** To know which words a comment is about, and what was tapped, the script looks at the text inside the page's `<main>` tag. On a page without that tag it now looks at the whole body. The bar is in the body too, so the script has to skip it: otherwise a tap on *Stop* would be noted as a tap on the page.

## A mistake found on the way

A browser keeps the comments under a name, and the name was the path of the page's source, such as `docs/index.nim`. A browser has one storage for each domain, and all the GitHub Pages sites of one account are on the same domain, such as `pietroppeter.github.io`. Two sites that both have a `docs/index.nim` at the same revision could have shown each other's comments. We found this by reading the code, and did not see it happen. The name is now the path of the page in its address, which starts with the site's name. On a nimib page it is the name of the repository followed by the path of the source, such as `narry/docs/index.nim`.

## What was checked

The test of narry's review mode came along, and passes here with new names. It presses every button in Chromium at the size of a phone, with a program in place of the voice. A second test uses the page with the red buttons, and a third opens every page of this site.

The tests missed two faults that the pictures showed: the letters in the comment's box were spaced as on the test page, and the link in the **?** window was dark blue on a dark background. Both are corrected.

Not checked yet: this version on an iPhone, and any browser other than Chromium.

## What comes next

Pietro tries it on his phone. Then narry takes Bubble Star in place of its own copy, and the other sites follow. The [roadmap](../../roadmap/) has the steps.
"""
nbSave
