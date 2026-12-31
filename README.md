# <img src="logo.svg" alt="" width="40" align="top"> Bubble Star

**A button to babble with any web page.**

A reader presses it to comment on the page while reading it, by writing or by talking. Then one press copies all the comments as one Markdown text to send to the author.

```html
<script src="https://pietroppeter.github.io/bubble-star/bubble-star.js" defer></script>
```

One JavaScript file, with no dependencies, no server and no account. **[Try it on its own site](https://pietroppeter.github.io/bubble-star/)**: press the speech bubble with a star at the top of any page.

- [Use it](https://pietroppeter.github.io/bubble-star/use-it/): the settings, your own button, the colours, and one line of Nim for [nimib](https://github.com/pietroppeter/nimib) pages
- [How a review works](https://pietroppeter.github.io/bubble-star/how-to-review/), for readers
- [Roadmap](https://pietroppeter.github.io/bubble-star/roadmap/), [decisions](https://pietroppeter.github.io/bubble-star/decisions/) and [devlog](https://pietroppeter.github.io/bubble-star/devlog/)
- [A skill](skills/bubble-star-review/SKILL.md) that tells a coding agent how to apply a review

To work on it, read [AGENTS.md](AGENTS.md). `npm install && npx playwright install chromium` once, then `npm test`.

MIT License.
