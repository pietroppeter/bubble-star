# Changelog

## Unreleased: 0.1.0

The first version as a library of its own, from the review mode of narry's site:

- one script tag puts it on any page, with a bubble that floats or in the page's own button;
- settings as attributes of the script tag, and colors as CSS variables;
- the open bubble takes the page's colors, through three more variables;
- the star is level with the icons beside it, and no square flashes on a tap;
- `data-old-page` brings along the comments of narry's older review mode;
- `data-send` adds a button *Send*, which opens a new GitHub issue, or a page of your own, with the review in it, and the window behind **?** says which;
- *Stop*, then *Talk* again on an iPhone or iPad works: the microphone stays on during a pause, because Safari hears nothing after it was closed. The button says *Pause*, a line in the bar says that what you said is kept, and closing the review turns the microphone off;
- a comment with nothing in it is not exported nor sent, and when the browser's storage is full the button *Storage full: export* exports;
- the number in the bar counts talks too, and opens them: a talk can be read, and deleted alone;
- *Talk* starts at the first press and listens for one language: English, or the one in `data-talk-language`;
- a second *Send* has only what is new or changed since the first, and *Send again* sends everything;
- *Delete* asks for a second press, which is the one that deletes;
- the bar says when comments wait on other pages of the site, with a link to each;
- comments and talks left on an older revision of a page, and never copied, are counted on the page and can be read and deleted there;
- the page *What this browser keeps* lists every comment and talk in the browser, to read, copy or delete, and `data-kept` links it from the bar;
- on an iPhone or iPad, *Talk* soon after a reload says at once that the phone may hear nothing;
- the window behind **?** and the export say which version and commit of Bubble Star is in use;
- `data-issues` shows the comments of a page that are in open issues on GitHub, marked on their words, with a link to each issue;
- *Send* hands the screenshots to a pan-pan server, which puts them in the issue; for GitHub's own form, a window says to paste them;
- the title of a review is a link to its page, so an issue leads back to it;
- the export's format is `bubble-star/1`;
- `bubble_star.nim` puts it on a nimib page.
