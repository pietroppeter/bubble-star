## A nimib page with nothing but the one line, written in the page itself. tests/site.mjs opens it.
import std/json
import nimib, bubble_star

nbInit
nb.doc.filename = "tests/nimib_page.html"
nb.doc.context["disableHighlightJs"] = %true   # nimib takes it from another site, which a test does not need
nbText "# A nimib page\n\nIts only addition is one line of Nim.\n\n## A section\n\nWords to comment on."
nbBubbleStar()
nbSave
