## Use it, docs/use-it/index.html: the script tag and its settings, the page's own button, the colors, and nimib. Kept up to date.
import nimib
import blocks

nbInit
nb.usePage("use-it", "Use it", "How to put Bubble Star on a page: one script tag, its settings, your own button and colors, and one line of Nim for nimib.")

nbTitle "Use it", """
One script tag is enough. Everything else on this page is optional.
"""
nbToc

nbText: """
## The script tag

```html
<script src="https://pietroppeter.github.io/bubble-star/bubble-star.js" defer></script>
```

This address always gives the newest version, which may reach a reader up to ten minutes after it is published, because browsers keep a copy. The **?** of the bar says which one is in use, with its commit, and so does the line `made_with` of an export. To choose when it changes, copy [bubble-star.js](https://github.com/pietroppeter/bubble-star/blob/main/bubble-star.js) beside your pages and load your copy. It is one file with no dependencies, and it needs no build step.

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
| `data-talk-language` | the language *Talk* listens for, one for the whole page, such as `it-IT` | `en-US` |
| `data-old-page` | for a page that had `nimib-review`, the review mode before Bubble Star: the name its comments were kept under, so that they come along | nothing is looked for |
| `data-kept` | a page that lists everything the browser keeps, for the line about comments that wait on other pages. [Ours](../kept/) shows only what was written on the sites of its own domain: for yours, copy it there | no link |
| `data-send` | where a review goes, for the button *Send* ([below](#a-button-to-send-the-review)) | no such button: the reader copies the review with *Export* |
| `data-issues` | the repository on GitHub, as `OWNER/REPOSITORY`, whose open issues are shown on the page ([below](#the-comments-in-open-issues)) | the reader sees only their own comments |
| `data-help` | the page that the help window links to (the **?** in the bar opens it); write `none` for no link | [How a review works](../how-to-review/) |
| `data-button` | write `none` for no floating bubble; your own button and `?review` still open the review | the bubble floats, unless the page has its own button |

With `data-version`, the comments belong to one revision of the page. When you publish a new revision, the reader no longer sees the comments made on the old one. Those that were never copied are not lost: the next export includes them, and says which revision they are about.

The line *Page revision 12* appears under the title, or in an element with the attribute `data-bubble-star-revision`.

If you publish the same page at several addresses, such as a preview for each commit, give it one `data-page`. Otherwise each address has its own comments.

## A button to send the review

Without this setting, a reader copies the review with *Export* and pastes it where you read it. With `data-send`, the bar also has a button *Send*, which opens the address you name in a new tab, with the review already there:

```html
<script src="bubble-star.js" data-send="https://github.com/OWNER/REPOSITORY/issues/new" defer></script>
```

- **A new issue on GitHub**, as above. The reader signs in to GitHub, sees the title and the text filled in, and submits the issue under their own name. You need no server. GitHub accepts a limited length: a review of about 4,500 characters still fits in the link. A longer one is copied, and a window tells the reader to paste it in the issue.
- **A server of yours.** For any other address, the title and the text come after the `#`, as `#title=…&review=…`. A browser does not send that part to the server: a script of the page there reads it, shows it to the reader, and sends it when the reader says so. [pan-pan](https://github.com/pietroppeter/panpan) is such a server: it opens the issue for a reader who signs in with GitHub, so a long review needs no pasting, and it puts the reader's screenshots in the issue (it asks the page for them in a message; they are not in the address), and its page also offers GitHub's own form.

Bubble Star is not told whether the reader sent the review in the end. So the comments stay on the page, and *Clear* appears in the bar.

## The comments in open issues

When reviews arrive as issues on GitHub, the page can show them to every reader:

```html
<script src="bubble-star.js" data-issues="OWNER/REPOSITORY" data-source="docs/guide.md" defer></script>
```

When a reader opens the review, the words that somebody commented on have a dashed line under them, and the bar counts the comments. A tap shows a comment, who wrote it, and a link to its issue, where people answer. A comment leaves the page when its issue is closed.

- **Which issues are shown.** Anybody can open an issue, and its words would appear on your page. So Bubble Star shows a review that a member of the repository wrote. Any other review is shown after you give its issue the label `on-page`. This also holds for a review that a reader sent through pan-pan.
- **Which page a comment belongs to.** The issue has to hold a review as *Export* writes it. Its `source` is compared with the page's `data-source`, or its address when one of the two has no source.
- **What is asked of GitHub.** The reader's browser asks GitHub for the 100 newest open issues and pull requests, so GitHub sees the reader's network address. It asks when a review is opened and when the reader comes back to the tab, at most once a minute in each tab, and again after *Send*. The repository has to be public. GitHub answers 60 such requests an hour to one network address. After that, the page shows no comments of others until the hour has passed.

## The colors

Bubble Star takes its colors from six CSS variables, when the page sets them:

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

The bubble in your own button has the color of the button's text, so it looks like the other icons of your header. While a review is open, the bubble is filled with the color of the taps. Three more variables change that:

```css
:root {
  --bubble-star-open: #8e3a93;       /* the inside of the open bubble */
  --bubble-star-open-star: #ffffff;  /* its star */
  --bubble-star-open-line: #0e6e9e;  /* its outline: the color of the inside, when not set */
}
```

The page's other styles do not change the bar and its windows. The exceptions are styles marked `!important`, and rules that name an `id` of the `body` or `html` element.

## On a nimib page

```nim
import nimib, bubble_star

nbInit
nbBubbleStar()

nbText: "A page to comment on."
nbSave
```

`bubble_star.nim` is in the same repository. Install it with `nimble install https://github.com/pietroppeter/bubble-star`, or put a clone on the path. `nbBubbleStar` reads the notebook's file, its revision and its commit from git when the page is built. The revision is the number of commits that changed the notebook.

`nbBubbleStar()` writes the whole script into the HTML, so the page works as a single file. For a site with many pages, `nbBubbleStar(tsrc = "../bubble-star.js")` loads a shared copy instead. The other arguments are settings of the table above with a `t` in front, as nimib writes the arguments of its blocks: `tlibrary` is `data-library`, and `ttalkLanguage` is `data-talk-language`. The others are `thelp`, `tpage`, `ttitle`, `troot`, `tbutton`, `toldPage`, `tkept`, `tsend` and `tissues`.

## Where it works

- The page needs a text that stays as it is while it is read, such as an article or documentation. An application that redraws its page would lose the marks.
- The tests run in Chromium at the size of a phone. The review mode Bubble Star comes from is used on an iPhone, in Safari. This version has not been tried there yet.
- If your site sends a `Content-Security-Policy` header, it has to allow the script (`script-src https://pietroppeter.github.io`, or your own address) and the styles it adds (`style-src 'unsafe-inline'`). With `data-issues` it also has to allow `connect-src https://api.github.com`.
"""
nbSave
