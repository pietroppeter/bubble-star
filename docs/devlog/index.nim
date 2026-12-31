## The devlog, docs/devlog/index.html: every post, the newest first.
import std/algorithm
import nimib
import ../blocks

nbInit
nb.usePage("devlog", "Devlog", "How Bubble Star is made, a step at a time.")
nbTitle "Devlog", "How Bubble Star is made, a post for each step, the newest first."
var list = ""
for p in devlogPosts().reversed:
  list.add "### [" & p.title & "](" & p.slug & "/)\n\n*" & $p.number & " · " & p.date & "*. " & p.lede & "\n\n"
nbText list
nbSave
