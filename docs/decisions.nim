## The decision records, docs/decisions/index.html, from the files of docs/decisions/.
import std/[os, strutils, algorithm, sequtils]
import nimib
import blocks

nbInit
nb.usePage("decisions", "Decisions", "The choices behind Bubble Star, each with its reasons.")
nbTitle "Decisions", """
The choices that somebody could reasonably make another way, each with its reasons. A decision is *accepted* when Pietro made it in his own words, and *proposed* until then. Bubble Star already works as a proposed one says, and it can still change.
"""
nbToc
for path in toSeq(walkFiles(docsDir / "decisions" / "*.md")).sorted:
  let parts = readFile(path).split("---\n", maxsplit = 2)
  var title, status, date = ""
  for line in parts[1].splitLines:
    let pair = line.split(": ", maxsplit = 1)
    if pair.len == 2:
      case pair[0]
      of "title": title = pair[1]
      of "status": status = pair[1]
      of "date": date = pair[1]
      else: doAssert false, path & ": " & line
  doAssert title.len > 0 and status in ["accepted", "proposed"] and date.len > 0, path
  nbText "## " & path.extractFilename[0 .. 3] & " " & title & "\n\n" & state(status) & ", " & date & "\n\n" & parts[2].strip.replace("## ", "### ")
nbSave
