## devlog: 2 Jan 2027 | From the page to an issue, and back | A reader can send comments without copying them, and the comments in open issues are shown on the page they are about.
import nimib
import ../blocks

nbInit
nb.usePost()

nbText: """
## Two settings for the author of a page

Bubble Star is a button that lets a reader comment on a web page, in writing or by voice. The reader can select some words first, and the comment then quotes them. Until now the comments stayed in the reader's browser: *Export* copied them as one text, and the reader had to paste it somewhere for the author to see it.

The script tag of Bubble Star now has two more settings. An author can use one, both or neither.

```html
<script src="bubble-star.js"
        data-send="https://github.com/OWNER/REPOSITORY/issues/new"
        data-issues="OWNER/REPOSITORY" defer></script>
```

- **`data-send`** adds the button *Send*. It opens the address you name in a new tab, with the comments already filled in. In the example the address is GitHub's own form for a new issue.
- **`data-issues`** shows the comments that are in the open issues of that repository. Each review names its page, so Bubble Star can pick the ones about the page that is open. The words that a comment quotes get a dashed line there, and a tap on them opens the comment, with a link to its issue.

[Use it](../../use-it/) explains both.

## GitHub's form, or a server

GitHub's form costs the author nothing to set up, but it takes the text from its address, and an address can only be so long. For a reader who is not signed in, GitHub first shows its sign-in page and makes the address longer on the way, so only about 4,500 characters of comments fit. Bubble Star cannot know who is signed in, so it keeps to that limit for everybody: it copies a longer review, and the reader pastes it into the form.

[pan-pan](https://github.com/pietroppeter/panpan), a small server by Pietro, the author of both projects, takes much longer reviews: up to 60,000 bytes, about 60,000 characters of English. The reader signs in with GitHub, and the server opens the issue. An author who wants this has to run the server.

Pietro decided that Bubble Star must work without pan-pan too ([the decisions](../../decisions/), number 12). So the open issues are read by the reader's browser directly from GitHub, and no server of ours takes part.

## Whose comments appear on the page

Anybody with an account on GitHub can open an issue in a public repository. If every issue appeared on the page, anybody could put words there.

So a review appears by itself only if a member of the repository wrote it. The review of anybody else appears once a member gives its issue the label `on-page`. The other way would be to show every review at once, and to close the issues that should not be there. That is less work for the author, but an insult would stay on the page until somebody noticed it. Pietro has not decided between the two yet, so this rule may change.

When an issue is closed, its comments leave the page.

## What was checked

[narry](https://pietroppeter.github.io/narry/), the array library whose pages Bubble Star comes from, uses both settings, with pan-pan for *Send*. On 2 January Pietro sent a short test comment from one of its pages, and it arrived whole as [issue 540](https://github.com/pietroppeter/narry/issues/540). Pietro then closed the issue. Later we opened the same page in Chromium, at the size of a phone. Our test answered in place of GitHub, with issue 540 marked as open, and the comment appeared on the page.

On the same pages a review of 18,000 characters reached pan-pan's page whole. It was not sent, because our test cannot sign in to GitHub.

Two things are not checked. We have not seen `data-issues` work with GitHub's own answer, because the computer that runs our tests is not allowed to ask GitHub for it. And nobody has sent a review by voice through pan-pan.

## More about it

narry's devlog tells the rest in [Comments on a page, sent without copying](https://pietroppeter.github.io/narry/devlog/sending-a-review-from-the-page/): what the server needs, how it keeps spam away, and why an iPhone heard nothing when a reader stopped talking and then started again.
"""

nbSave
