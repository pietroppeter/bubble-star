## How a review works, docs/how-to-review/index.html: for a reader. The ? window of Bubble Star links here from any site, unless its page names
## another, so this page speaks of no site in particular. Kept up to date. After narry's docs/reviewing.nim.
import nimib
import blocks

nbInit
nb.usePage("how-to-review", "How a review works", "How to comment on a page that has Bubble Star, by writing or by talking, and how to send your comments.")

nbTitle "How a review works", """
A page with a speech bubble with a star lets you comment on it while you read, by writing or by talking. Then you copy all your comments with one press and send them to the author.
"""
nbToc

nbText: """
You don't need to know the subject well to help. An author wants to hear that a sentence is hard to follow, that a picture does not work on your phone, or that a step is missing. You can try everything on this page.

## Comment in writing

1. Press the **bubble with a star**. A small bar appears. The first time, a window says what the bar is for, and later the **?** opens that window again.
2. Select the words you want to comment on, and press **Comment ✓** in the bar.
3. Write what should change, and why, and press **Done**.

Without a selection the button says **Note**, and the comment is about the whole page. You can paste a screenshot into a comment. The number in the bar counts your comments and your talks. Press it, or words you have marked, to open a comment again and change it or delete it.

## Comment by talking

Press **Talk**, allow the microphone, and say what you think while you scroll. When you say *this picture* or *this number*, tap it. The page writes down your words, which section was on the screen, and what you tapped.

- Each tap leaves a square with a number. Tap the square to remove it, or drag it to the right place.
- *Talk* listens for one language, which the page's author sets. It is English unless they chose another. What you say in another language comes out as wrong words.
- Press **Stop** for a pause, and **Talk** to go on, as often as you like. On an iPhone or iPad the button says **Pause**.
- **On an iPhone or iPad the microphone stays on during a pause.** If the page closed it, the phone would hear nothing at your next *Talk*. What you say in a pause is not written down. Closing the review turns the microphone off, and so does a pause of five minutes. After that the phone may hear nothing until you close the browser and open the page again.
- **Look at the bar when you begin: it shows your words as you say them.** When the microphone hears nothing, the bar gets a thick yellow border and says so, with what to try. On an iPhone that happens after the microphone was turned off: close the browser and open the page again. What you said and tapped is kept.
- To read what the page heard, press the number in the bar: a talk opens after your comments. You cannot change its words there, but you can delete it. You can correct them in the text, after *Export*.

*Talk* needs a browser that can turn speech into text, such as Safari or Chrome. Any other browser tells you so when you press the button.

## Read what others said

On some pages, words have a dashed line under them, and the bar says *3 comments in open issues*. These are comments that others sent and that are still open on GitHub. Tap the words, or that line in the bar, to read a comment. It says who wrote it and links to its issue, where you can answer. You cannot change or delete these comments on the page, and your own are counted apart.

## Send it

1. Press **Export**. Everything you wrote and said on the page is copied as one text.
2. Paste the text where the author reads it: an issue, an email, a chat. You can edit it there first.
3. If you added screenshots, attach them too: the text only has their names. A press on a screenshot in your comment opens it, with a button to copy it.

Some pages also have a button **Send**. It opens a new tab with your comments already in it, such as a new issue on GitHub. Read them once more there, and send them. If they are too long for that, they are copied, and a small window asks you to paste them. Some pages can send your screenshots too, and show them to you before you send. Otherwise a window says that they are not sent, and you paste them into the issue afterwards. An issue on GitHub is usually public, and has your account's name on it.

If you comment on the page again after *Send*, the next *Send* has only what is new or changed. When nothing is new, the button says **Send again** and sends everything once more: nobody tells the page whether you submitted the first one. *Export* always copies everything.

If you left comments on other pages of the same site, and have neither copied nor sent them, a line in the bar says how many, with a link to each page. It shows after *Export* or *Send*, and on a page where you have no comments. Comments you left on an older revision of a page are counted and can be read on that page too, until you copy them.

After *Export* or *Send* a button **Clear** appears in the bar. It deletes your comments from the page, so you can start again. To delete one comment or talk, open it and press **Delete** twice.

## Who can see what you write
"""

nbNote """
- **Your comments stay in your browser** until you paste them somewhere, or press *Send* on a page that has it. Bubble Star sends them to nobody by itself, and they are still there when you come back in the same browser. On this site, [What this browser keeps](../kept/) lists them all, to read, copy or delete.
- **Your voice may leave your device.** The browser turns it into words, and to do that it may send the sound to its maker: Apple for Safari, Google for Chrome.
- **On a page that shows comments from open issues,** your browser asks GitHub for them when you open the review. GitHub sees your network address, as it does when you visit its site. What you write is not part of that request.
"""

nbText: """
## If you review often

The bar and the comment's box can be dragged to another place, and they stay there on the next page of the same site.

A link that ends in `?review` opens the page with the review already open, such as [this page](?review).
"""
nbSave
