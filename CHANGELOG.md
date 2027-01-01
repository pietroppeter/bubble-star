# Changelog

## Unreleased: 0.1.0

The first version as a library of its own, from the review mode of narry's site:

- one script tag puts it on any page, with a bubble that floats or in the page's own button;
- settings as attributes of the script tag, and colours as CSS variables;
- the open bubble takes the page's colours, through three more variables;
- the star is level with the icons beside it, and no square flashes on a tap;
- `data-old-page` brings along the comments of narry's older review mode;
- `data-send` adds a button *Send*, which opens a new GitHub issue, or a page of your own, with the review in it, and the window behind **?** says which;
- *Stop*, then *Talk* again on an iPhone or iPad works: the microphone stays on during a pause, because Safari hears nothing after it was closed. The button says *Pause*, a line in the bar says that what you said is kept, and closing the review turns the microphone off;
- a comment with nothing in it is not exported nor sent, and when the browser's storage is full the button *Storage full: export* exports;
- the number in the bar counts talks too, and opens them: a talk can be read, and deleted alone;
- on an iPhone or iPad, *Talk* asks which language you will speak, on a page with more than one, in place of a button beside it;
- the window behind **?** and the export say which version and commit of Bubble Star is in use;
- the export's format is `bubble-star/1`;
- `bubble_star.nim` puts it on a nimib page.
