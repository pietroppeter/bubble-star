## The home page, docs/index.html: what Bubble Star is, how to try it on this page, and how to get it.
import std/[os, strutils]
import nimib
import blocks

nbInit
nb.usePage("", "Home", "A button to babble with any web page: comment on it, by writing or by talking, and copy the review as Markdown.")

nbTitle "Bubble Star", """
**A button to babble with any web page.**

A reader presses it to comment on the page while reading it, by writing or by talking. Then one press copies all the comments as one text to send to the author.
"""

nbText: """
Try it here: press the speech bubble with a star at the top of this page. A small bar appears, with these buttons:

- **Note** writes a comment. Select some words first, and the comment is about those words.
- **Talk** writes down what you say while you scroll. Tap something while you talk, and the text says what you tapped.
- **Export** copies everything. It appears after your first comment.

[How a review works](how-to-review/) explains the rest to a reader.

## Put it on a page

Add one line of HTML to the page:

```html
<script src="https://pietroppeter.github.io/bubble-star/bubble-star.js" defer></script>
```

The bubble then floats in the bottom right corner. [Use it](use-it/) says how to put the bubble in your own header, how to set the colours, and how to load a copy of the file from your own site.

[nimib](https://github.com/pietroppeter/nimib) makes web pages from programs written in the language Nim. There, the package `bubble_star` adds the script with one call, `nbBubbleStar()`. The reviews of such a page also say which file it is made from, and at which commit.

## What the author gets

The review is Markdown. This one has a written comment and a short talk:
"""

nbText: "~~~markdown\n" & readFile(docsDir / "data" / "example_review.md").strip & "\n~~~"

nbText: """
Each comment quotes the words it is about and names their section, so a person or a coding agent can find the place. For a coding agent there is also a [file of instructions](https://github.com/pietroppeter/bubble-star/blob/main/skills/bubble-star-review/SKILL.md) (a *skill*) in the repository, which says how to read a review and apply it.

## What it does not do

- **It sends nothing by itself.** The comments stay in the reader's browser until the reader copies them, or presses *Send* on a page that has that button. There is no server and no account of its own. A page can also [show the comments in its open issues](use-it/#the-comments-in-open-issues), which the reader's browser reads from GitHub.
- **It does not show one reader's comments to another.**
- **It does not recognise speech by itself.** The browser does, and Safari and Chrome may send the sound to Apple or Google for that. In a browser that cannot do it, *Talk* says so, and *Note* still works.

## Where it stands

The comments were first made for the site of [tabelline](https://pietroppeter.github.io/tabelline/devlog/review-mode/), a library for tables, and *Talk* was added on the site of [narry](https://pietroppeter.github.io/narry/), a library for arrays. The first version as a library of its own is 0.1.0. The [roadmap](roadmap/) lists what comes next, and the [devlog](devlog/) tells how each step was made.
"""
nbSave
