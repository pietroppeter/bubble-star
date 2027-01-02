## Bubble Star on a [nimib](https://github.com/pietroppeter/nimib) page, in one line:
##
## ```nim
## import nimib, bubble_star
## nbInit
## nbBubbleStar()
## ```
##
## The page then has the bubble, and the export names the notebook, its revision and its commit, read from git when the page is built.
## The script is written inside the page, which stays one file; `src` names a shared copy instead.
import std/[os, osproc, strutils, strformat, times, hashes, sugar]
import nimib

const bubbleStarJs* = staticRead(currentSourcePath().parentDir / "bubble-star.js")
  ## The script itself, for a site that writes one copy of it beside its pages.

type Revision* = object
  ## `number`: the commits that changed the source, with a `+` when it has changes that are not committed; outside git, a hash of
  ## the source. `commit` and `updated` are of the last one, and empty outside git.
  number*, commit*, updated*: string

proc repoRoot(file: string): string =
  for dir in file.parentDirs(inclusive = false):
    if dirExists(dir / ".git") or fileExists(dir / ".git"): return dir   # a file in a worktree

proc git(root, args: string): string =
  let (text, code) = execCmdEx("git " & args, workingDir = root)
  if code == 0: text.strip else: ""

proc revision*(file: string): Revision =
  ## The revision of `file`, from git.
  let root = repoRoot(file)
  if root.len > 0:
    let rel = quoteShell(file.relativePath(root))
    let commits = git(root, "log --format=%h%x7C%cs -- " & rel)
    if commits.len > 0:
      let last = commits.splitLines[0].split('|')
      return Revision(number: $commits.splitLines.len & (if git(root, "status --porcelain -- " & rel).len > 0: "+" else: ""),
                      commit: last[0], updated: parse(last[1], "yyyy-MM-dd", utc()).format("d MMM yyyy"))
  Revision(number: toHex(hash(if fileExists(file): readFile(file) else: file)).toLowerAscii[^7 .. ^1])

func attributes(pairs: openArray[(string, string)]): string =
  for (name, value) in pairs:
    if value.len > 0:
      result.add &" data-{name}=\"" & value.multiReplace(("&", "&amp;"), ("\"", "&quot;"), ("<", "&lt;"), (">", "&gt;")) & "\""

proc bubbleStarTag*(file: string, src = "", page = "", title = "", library = "", help = "", talkLanguage = "", button = "", root = "", oldPage = "", send = "", kept = "", issues = ""): string =
  ## The script tag for the page made from the notebook `file`: what `nbBubbleStar` adds.
  let top = repoRoot(file)
  let source = if top.len > 0: file.relativePath(top).replace('\\', '/') else: file.extractFilename
  # the comments are kept by this key in the browser: with the repository's name, because all the sites of one GitHub account share a storage
  let repo = if top.len > 0: git(top, "config --get remote.origin.url").strip(chars = {'/'}, leading = false).split({'/', ':'})[^1] else: ""
  let key = if page.len > 0: page
            else: (if repo.len > 0: repo.dup(removeSuffix(".git")) elif top.len > 0: top.extractFilename else: "") & "/" & source
  let r = revision(file)
  let settings = attributes({"page": key, "title": title, "source": source, "version": r.number, "commit": r.commit, "updated": r.updated,
                             "library": library, "help": help, "talk-language": talkLanguage, "button": button, "root": root, "old-page": oldPage, "send": send, "kept": kept, "issues": issues})
  if src.len > 0: &"<script src=\"{src}\"{settings} defer></script>"
  else: &"<script{settings}>\n{bubbleStarJs}</script>"

template nbBubbleStar*(tsrc = "", tpage = "", ttitle = "", tlibrary = "", thelp = "", ttalkLanguage = "", tbutton = "", troot = "", toldPage = "", tsend = "", tkept = "", tissues = "") =
  ## Bubble Star on this page. Every argument can be left out, and says what the attribute of the same name says (the page *Use it*):
  ## `tsrc` is the address of a shared copy of the script, `tpage` keeps the comments' key when the notebook is renamed.
  nbRawHtml bubbleStarTag(nb.doc.thisFile.string, tsrc, tpage, ttitle, tlibrary, thelp, ttalkLanguage, tbutton, troot, toldPage, tsend, tkept, tissues)
