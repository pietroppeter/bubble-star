## What this browser keeps, docs/kept/index.html: every comment and talk that Bubble Star left in the reader's browser for the pages of this
## domain, to select, copy or delete. Its program is docs/assets/kept.js. With ?example in the address it shows made-up ones.
import nimib
import blocks

nbInit
nb.usePage("kept", "What is kept", "The comments and talks that Bubble Star keeps in your browser: read them, copy them, delete them.")

nbTitle "What this browser keeps", """
Your comments and talks on every page of this site, also where the page has changed since. Only this browser has them.
"""
nbKept

nbText: """
## How it works

- **Copy** gives one text with what you selected, page by page, in the same form as *Export*. Paste it where the author reads it. What you copied here no longer counts as waiting.
- **Delete** removes what you selected from this browser, for good. It asks for a second press.
- The name of a page opens it with its review open. A comment whose words are gone from the page can still be read here.
- *Copied* and *sent* mean that you pressed the button: nobody tells this page whether you pasted the text.

This page sees the comments of every site at its own address, the part before the first `/`. A browser keeps those of other addresses apart. [See it with an example](?example).

Besides the comments, Bubble Star keeps whether a review is open, where you moved the bar and the box, the name and address of each page you commented on, when you last copied or sent, when the microphone was last on, and that you have seen its first window.
"""

nbSave
