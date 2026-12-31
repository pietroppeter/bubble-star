## The home page, docs/index.html: what Bubble Star is, how to try it on this page, and how to get it.
import std/[os, strutils]
import nimib
import blocks

nbInit
nb.usePage("", "Home", "Comment on any web page, by writing or by talking, and copy the review as Markdown.")

nbTitle "Bubble Star", """
A button for any web page. It lets a reader comment on the page while reading it, by writing or by talking, and copies all the comments as one text to send to the author.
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

A page made with [nimib](https://github.com/pietroppeter/nimib) needs one line of Nim, `nbBubbleStar()`, and its reviews also say which file the page is made from, and at which commit.

## What the author gets

The review is Markdown. This one has a written comment and a short talk:
"""

nbText: "~~~markdown\n" & readFile(docsDir / "data" / "example_review.md").strip & "\n~~~"

nbText: """
Each comment quotes the words it is about and names their section, so a person or a coding agent can find the place. [Bubble Star's skill](https://github.com/pietroppeter/bubble-star/blob/main/skills/bubble-star-review/SKILL.md) tells a coding agent how to read a review and apply it.

## What it does not do

- **It sends nothing.** The comments stay in the reader's browser until the reader copies them and pastes them somewhere, such as a GitHub issue or a chat. There is no server and no account.
- **It does not show one reader's comments to another.**
- **It does not recognise speech by itself.** The browser does, and Safari and Chrome may send the sound to Apple or Google for that. In a browser that cannot do it, *Talk* says so, and *Note* still works.

## Where it stands

Bubble Star began as the review mode of [tabelline](https://pietroppeter.github.io/tabelline/devlog/review-mode/)'s pages, and learnt to listen on [narry](https://pietroppeter.github.io/narry/)'s. The first version as a library of its own is 0.1.0. The [roadmap](roadmap/) lists what comes next, and the [devlog](devlog/) tells how each step was made.
"""
nbSave
