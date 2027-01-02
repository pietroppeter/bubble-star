## Builds every page: `nim r docs/all.nim`. With `-d:preview` the links work in a claude.ai artifact and from a disk.
## A page is a notebook; a new page adds its name here, and its line to `sitePages` (blocks.nim); a post adds only its name here.
{.warning[UnusedImport]: off.}
import std/[os, osproc, strutils]
import theme, blocks
import index, use_it, how_to_review, kept, roadmap, decisions, working_rules
import devlog/index as devlogIndex
import devlog/a_star_of_its_own, devlog/narry_uses_it, devlog/there_and_back

writeFile(docsDir / "assets" / "site.css", siteCss())
# The address any page can load it from. The copy names its commit, so that a reader can tell which one a browser kept.
block:
  let (last, code) = execCmdEx("git log -1 --format=%h%x7C%cI", workingDir = repoDir)
  let parts = last.strip.split('|')
  doAssert code == 0 and parts.len == 2, last
  const empty = "var BUILD = { commit: '', at: '' };"
  let script = readFile(repoDir / "bubble-star.js")
  doAssert empty in script
  writeFile(docsDir / "bubble-star.js", script.replace(empty, "var BUILD = { commit: '" & parts[0] & "', at: '" & parts[1] & "' };"))
