## Use it, docs/use-it/index.html: the script tag and its settings, the page's own button, the colours, and nimib. Kept up to date.
import nimib
import blocks

nbInit
nb.usePage("use-it", "Use it", "How to put Bubble Star on a page: one script tag, its settings, your own button and colours, and one line of Nim for nimib.")

nbTitle "Use it", """
One script tag is enough. Everything else on this page is optional.
"""
nbToc

nbText: """
## The script tag

```html
<script src="https://pietroppeter.github.io/bubble-star/bubble-star.js" defer></script>
```

This address always gives the newest version. To choose when it changes, copy [bubble-star.js](https://github.com/pietroppeter/bubble-star/blob/main/bubble-star.js) beside your pages and load your copy. It is one file with no dependencies, and it needs no build step.

The bubble floats in the bottom right corner, and a reader can drag it. A link that ends in `?review` opens the page with the review already open, which is handy for a page you want somebody to comment on.

## Your own button

An empty button with the attribute `data-bubble-star`, anywhere on the page, gets the drawing of the bubble and opens the review. The floating bubble then does not appear.

```html
<header>
  <button type="button" data-bubble-star></button>
</header>
```

A button that already has something in it keeps it. While the review is open the button has `aria-pressed="true"`, for your styles.

## The settings

Settings are attributes of the script tag:

```html
<script src="bubble-star.js" data-source="docs/guide.md" data-version="12" data-commit="a1b2c3d" defer></script>
```

| Attribute | What it says | Without it |
| --- | --- | --- |
| `data-title` | the page's title, in the export | the title of the document |
| `data-source` | the file the page is made from, in the export | left out |
| `data-commit` | the commit the page was built from, in the export | left out |
| `data-version` | the page's revision, in the export and on the page | left out |
| `data-updated` | the day of that revision, shown beside it | left out |
| `data-library` | what the page was written for, such as `narry 0.3.1`, shown beside the revision | left out |
| `data-page` | the name the comments are kept under in the browser | the path of the page |
| `data-root` | a CSS selector for the element that holds the text | `main`, or the whole body |
| `data-talk-languages` | the languages a reader can speak, the default first: `en-US it-IT` | `en-US` |
| `data-help` | the page that the **?** window links to, or `none` | [How a review works](../how-to-review/) |
| `data-button` | `none` for no floating bubble: only `?review` opens the review | the bubble floats |

With `data-version`, the comments belong to one revision of the page: a new revision starts empty, and comments that were never copied come along in the next export, marked with the revision they were written on. The line *Page revision 12* appears under the title, or in an element with the attribute `data-bubble-star-revision`.

If you publish the same page at several addresses, such as a preview for each commit, give it one `data-page`. Otherwise each address has its own comments.

## The colours

Bubble Star takes its colours from six CSS variables, when the page sets them:

```css
:root {
  --bubble-star-paper: #14202b;    /* behind the bar and the comments */
  --bubble-star-ink: #eaf2f8;      /* text and borders */
  --bubble-star-accent: #4fb3bf;   /* the words that are marked */
  --bubble-star-tap: #ff9f80;      /* the squares left by taps */
  --bubble-star-warning: #d9a91e;  /* when the microphone hears nothing */
  --bubble-star-font: Georgia, serif;
}
```

The page's other styles do not reach the bar and its windows, unless they are marked `!important`.

## On a nimib page

```nim
import nimib, bubble_star

nbInit
nbBubbleStar()

nbText: "A page to comment on."
nbSave
```

`bubble_star.nim` is in the same repository. Install it with `nimble install https://github.com/pietroppeter/bubble-star`, or put a clone on the path. `nbBubbleStar` reads the notebook's file, its revision and its commit from git when the page is built. The revision is the number of commits that changed the notebook.

The script goes inside the page, which stays one file. For a site with many pages, `nbBubbleStar(tsrc = "../bubble-star.js")` loads a shared copy instead. The other arguments are the settings above: `tlibrary`, `thelp`, `ttalkLanguages`, `tpage`, `ttitle`, `troot`, `tbutton`.

## Where it works

- The page needs a text that stays as it is while it is read, such as an article or documentation. An application that redraws its page would lose the marks.
- The tests run in Chromium at the size of a phone. The review mode Bubble Star comes from is used on an iPhone, in Safari. This version has not been tried there yet.
- A page with a content security policy has to allow the script, and the style element that the script adds.
"""
nbSave
