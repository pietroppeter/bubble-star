## Builds every page: `nim r docs/all.nim`. With `-d:preview` the links work in a claude.ai artifact and from a disk.
## A page is a notebook; a new page adds its name here, and its line to `sitePages` (blocks.nim); a post adds only its name here.
{.warning[UnusedImport]: off.}
import std/os
import theme, blocks
import index, use_it, how_to_review, roadmap, decisions, working_rules
import devlog/index as devlogIndex
import devlog/a_star_of_its_own, devlog/narry_uses_it

writeFile(docsDir / "assets" / "site.css", siteCss())
copyFile(repoDir / "bubble-star.js", docsDir / "bubble-star.js")   # the address any page can load it from
