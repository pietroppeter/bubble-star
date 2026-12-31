## The roadmap, docs/roadmap/index.html, from docs/data/roadmap.json: the steps in order, and the ideas.
import std/[json, os]
import nimib
import blocks

let map = parseFile(docsDir / "data" / "roadmap.json")
nbInit
nb.usePage("roadmap", "Roadmap", "The steps of Bubble Star, done and to do, and the ideas that have no step yet.")
nbTitle "Roadmap", "The steps, in the order they will be done, and the ideas that are not steps yet."

var steps = "## The steps\n\n"
for s in map["steps"]:
  steps.add "### " & s["title"].getStr & "\n\n" & state(s["status"].getStr) & ". " & s["what"].getStr & "\n\n*Done when:* " & s["done_when"].getStr
  if "post" in s: steps.add " [Read the post](../devlog/" & s["post"].getStr & "/)."
  steps.add "\n\n"
nbText steps

var ideas = "## Ideas\n\nNobody has started these. An idea that starts becomes a step.\n\n"
for i in map["ideas"]:
  ideas.add "- **" & i["title"].getStr & "** (" & i["from"].getStr & ", " & i["on"].getStr & "). " & i["what"].getStr & "\n"
nbText ideas
nbSave
