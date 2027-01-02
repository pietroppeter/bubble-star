## The blocks of the pages: `usePage` and `usePost` first, then Markdown in `nbText`, `nbCode` for Nim that runs, and
## `nbTitle`, `nbToc`, `nbNote`, `nbFold`. After narry's docs/blocks.nim, with much less in it.
import std/[os, strutils, strformat, json, algorithm, times, hashes]
import nimib, nimib/highlight
import highlighter, library
from theme import siteCss
import ../bubble_star
export library

const
  docsDir* = currentSourcePath().parentDir
  repoDir* = docsDir.parentDir

func inline(md: string): string = markdownToHtml(md).strip.replace("<p>", "").replace("</p>", "")

# ---- Markdown: anchors, highlighted fences, tables that scroll

func plainText(s: string): string =
  var inTag = false
  for c in s:
    if c == '<': inTag = true
    elif c == '>': inTag = false
    elif not inTag and c notin {'*', '`'}: result.add c
  result = result.multiReplace(("&lt;", "<"), ("&gt;", ">"), ("&quot;", "\""), ("&#39;", "'"), ("&amp;", "&"))

func slugify*(s: string): string =
  ## The anchor of a heading: lower case words joined by `-`.
  for c in s.plainText.toLowerAscii:
    if c in {'a'..'z', '0'..'9'}: result.add c
    elif result.len > 0 and result[^1] != '-': result.add '-'
  result = result.strip(chars = {'-'})

func between(html, open, close: string, change: proc (inner: string): string {.noSideEffect.}): string =
  ## Every piece from `open` to `close` changed, both ends included.
  var i = 0
  while true:
    let a = html.find(open, i)
    let b = if a < 0: -1 else: html.find(close, a + open.len)
    if b < 0: return result & html[i .. ^1]
    result.add html[i ..< a] & change(html[a + open.len ..< b])
    i = b + close.len

func pageHtml(md: string): string =
  result = markdownToHtml(md).replace("<table>", "<div class=\"table\"><table>").replace("</table>", "</table></div>")
  for level in 2 .. 3:
    result = result.between(&"<h{level}>", &"</h{level}>", func (inner: string): string =
      let id = slugify(inner)
      &"""<h{level} id="{id}">{inner}<a class="here" href="#{id}" aria-label="Link to this section"></a></h{level}>""")
  result = result.between("<pre><code class=\"language-", "</code></pre>", func (inner: string): string =
    let parts = inner.split("\">", maxsplit = 1)
    let code = parts[1].multiReplace(("&lt;", "<"), ("&gt;", ">"), ("&quot;", "\""), ("&#39;", "'"), ("&amp;", "&")).strip(leading = false)
    "<pre><code class=\"hljs\">" & (if parts[0] == "nim": highlightNim(code) else: highlightOther(code, parts[0])) & "</code></pre>")
  when defined(preview):   # a claude.ai artifact and a file on a disk open a folder only by its index.html
    result = result.between("href=\"", "\"", func (inner: string): string =
      let cut = inner.find({'#', '?'})
      let (path, rest) = if cut < 0: (inner, "") else: (inner[0 ..< cut], inner[cut .. ^1])
      "href=\"" & (if path.endsWith("/") and "://" notin path: path & "index.html" else: path) & rest & "\"")

# ---- the blocks

newNbBlock(NbTitle):
  kicker: string
  title: string
  lede: string
  toHtml:
    (if blk.kicker.len > 0: &"""<p class="kicker">{esc(blk.kicker)}</p>""" else: "") &
      &"""<h1>{inline(blk.title)}</h1><div class="lede">{pageHtml(blk.lede)}</div>"""

template nbTitle*(ttitle, tlede: string, tkicker = "") =
  ## The title and what the page is for.
  nb.add newNbTitle(kicker = tkicker, title = ttitle, lede = tlede)

newNbBlock(NbToc):
  toHtml:
    var items = ""
    for b in nb.doc.blocksFlattened:
      if b of NbText:
        var fence = false
        for line in b.NbText.text.splitLines:
          if line.startsWith("```"): fence = not fence
          elif not fence and line.startsWith("## "):
            items.add &"""<li><a href="#{slugify(line[3 .. ^1])}">{inline(line[3 .. ^1])}</a></li>"""
    &"""<nav class="toc" aria-label="Contents"><p>Contents</p><ol>{items}</ol></nav>"""

template nbToc*() =
  ## The `##` headings of the page, found when it is saved.
  nb.add newNbToc()

newNbBlock(NbNote):
  text: string
  toHtml: "<div class=\"note\">" & pageHtml(blk.text) & "</div>"

template nbNote*(ttext: string) =
  ## Something to watch out for, or an open question.
  nb.add newNbNote(text = ttext)

newNbBlock(NbFold):
  label: string
  text: string
  toHtml: &"""<details><summary>{inline(blk.label)}</summary>{pageHtml(blk.text)}</details>"""

template nbFold*(tlabel, ttext: string) =
  ## Markdown that is folded until its label is pressed.
  nb.add newNbFold(label = tlabel, text = ttext)

func state*(s: string): string =
  ## `done`, `started` or `planned`, in its colour, inside Markdown.
  doAssert s in ["done", "started", "planned", "accepted", "proposed"], s
  let class = case s
    of "accepted": "done"
    of "proposed": "started"
    else: s
  &"<span class=\"state {class}\">{s}</span>"

# ---- the page

const sitePages* = [("", "Home"), ("use-it", "Use it"), ("how-to-review", "How a review works"), ("kept", "What is kept"), ("roadmap", "Roadmap"),
                    ("decisions", "Decisions"), ("devlog", "Devlog"), ("working-rules", "Working rules")]
  ## The pages: the folder and the name. The footer of every page links them.

func linkTo(home, folder: string): string =
  home & (if folder.len > 0: folder & "/" else: "") & (if defined(preview): "index.html" else: (if home.len + folder.len == 0: "./" else: ""))

func pageHeader(blk: JsonNode, nb: Nb): string =
  let c = nb.doc.context
  &"""<header><a href="{linkTo(c["home"].getStr, "")}">Bubble Star</a><span class="part">{esc(c["part"].getStr)}</span>""" &
    """<button type="button" data-bubble-star></button></header>"""

func pageFooter(blk: JsonNode, nb: Nb): string =
  let c = nb.doc.context
  result = "<footer><p>"
  for i, (folder, name) in sitePages:
    result.add (if i > 0: " · " else: "") & &"""<a href="{linkTo(c["home"].getStr, folder)}">{name}</a>"""
  result.add &""" · <a href="{repoUrl}">GitHub</a></p><p>Written in Nim with <a href="https://github.com/pietroppeter/nimib">nimib</a> 🐳 from """ &
    &"""<a href="{repoUrl}/blob/main/{c["source_path"].getStr}">{c["source_path"].getStr}</a>. Made by Pietro Peterlongo and Claude.</p></footer>"""

func pageText(blk: JsonNode, nb: Nb): string = pageHtml(blk{"text"}.getStr)
func nothing(blk: JsonNode, nb: Nb): string = ""

proc mark*(content: string): string = "?v=" & toHex(hash(content)).toLowerAscii[^8 .. ^1]
  ## Ends the address of a shared file, and changes with it: a browser that keeps yesterday's file asks for the new one.

proc usePage*(nb: var Nb, folder, part, description: string, title = "", depth = -1) =
  ## The page `docs/<folder>/index.html`: the look, the header with the bubble, the footer. Call it right after `nbInit`.
  let deep = if depth >= 0: depth elif folder.len == 0: 0 else: folder.count('/') + 1
  let home = "../".repeat(deep)
  nb.doc.filename = docsDir / folder / "index.html"
  createDir(docsDir / folder)
  let c = nb.doc.context
  c["title"] = %(if title.len > 0: title & " · " & libraryName elif folder.len == 0: libraryName else: part & " · " & libraryName)
  c["home"] = %home
  c["part"] = %part
  c["source_path"] = %nb.doc.thisFile.string.relativePath(repoDir).replace('\\', '/')
  # both files are written beside the pages by docs/all.nim
  c["stylesheet"] = %(&"""<meta name="description" content="{esc(description)}">""" & "\n" &
    """<link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2280%22>💬</text></svg>">""" & "\n" &
    &"""<link rel="stylesheet" href="{home}assets/site.css{mark(siteCss())}">""" & "\n" &
    bubbleStarTag(nb.doc.thisFile.string, src = home & "bubble-star.js" & mark(bubbleStarJs), help = linkTo(home, "how-to-review"), kept = linkTo(home, "kept")))
  for key in ["highlight", "nb_style"]: c[key] = %""
  c["disableHighlightJs"] = %true
  nb.backend.partials["header"] = pageHeader
  nb.backend.partials["footer"] = pageFooter
  nb.backend.partials["nbText"] = pageText
  nb.backend.partials["left"] = nothing
  nb.backend.partials["right"] = nothing

# ---- what this browser keeps

newNbBlock(NbKept):
  home: string
  version: string
  toHtml: &"""<div id="kept"><noscript>This list needs JavaScript.</noscript></div><script src="{blk.home}assets/kept.js{blk.version}" defer></script>"""

template nbKept*() =
  ## The list of the page *What this browser keeps*, drawn by docs/assets/kept.js.
  nb.add newNbKept(home = nb.doc.context["home"].getStr, version = mark(readFile(docsDir / "assets" / "kept.js")))

# ---- the devlog

type Post* = object
  ## A post, from the first line of its notebook: `## devlog: 31 Dec 2026 | Title | One sentence.`
  slug*, date*, title*, lede*: string
  number*: int   ## its place in time, from 1

proc devlogPosts*(): seq[Post] =
  ## The posts, the oldest first.
  for path in walkFiles(docsDir / "devlog" / "*.nim"):
    let first = readFile(path).splitLines[0]
    if not first.startsWith("## devlog:"): continue
    let p = first[10 .. ^1].split('|', maxsplit = 2)
    doAssert p.len == 3, path & ": the first line is `## devlog: 31 Dec 2026 | Title | One sentence.`"
    result.add Post(slug: path.splitFile.name.replace('_', '-'), date: p[0].strip, title: p[1].strip, lede: p[2].strip)
  result.sort(proc (a, b: Post): int =
    result = cmp(parse(a.date, "d MMM yyyy"), parse(b.date, "d MMM yyyy"))
    if result == 0: result = cmp(a.slug, b.slug))
  for i, p in result.mpairs: p.number = i + 1

proc usePost*(nb: var Nb) =
  ## A devlog post: the page, its title and its contents.
  let slug = nb.doc.thisFile.string.splitFile.name.replace('_', '-')
  for p in devlogPosts():
    if p.slug == slug:
      nb.usePage("devlog/" & slug, "Devlog", p.lede, title = p.title)
      nb.add newNbTitle(kicker = &"Devlog {p.number} · {p.date}", title = p.title, lede = p.lede)
      nb.add newNbToc()
      return
  doAssert false, slug & " is not a post"
