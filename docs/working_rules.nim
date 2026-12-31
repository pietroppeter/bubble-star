## The working rules, docs/working-rules/index.html: AGENTS.md as a page.
import std/[os, strutils]
import nimib
import blocks

nbInit
nb.usePage("working-rules", "Working rules", "The working rules for the coding agents, and people, that build Bubble Star.")
let parts = readFile(repoDir / "AGENTS.md").split("\n## ", maxsplit = 1)
nbTitle "Working rules", parts[0].split('\n', maxsplit = 1)[1].strip
nbToc
nbText "## " & parts[1]
nbSave
