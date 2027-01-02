// The comments that others sent: a review that became an issue on GitHub says which page it is about and quotes the words of each
// comment. This reads the open issues of a repository that anybody may read, and gives back the comments that are about `page`. The only
// request Bubble Star makes, and only on a page that names its repository (data-issues), when a reader opens the review.
//   openComments(page, done)   done gets [{ id, quote, prefix, suffix, where, text, who, at, number, url, answers, issue: true }]
// Anybody can open an issue, and its words would be on the author's page. So an issue counts when somebody of the repository wrote it, or when
// it has the label on-page, which only they can give. pan-pan opens every issue in the name of the repository's owner, and its first line says
// who wrote the review: a reader's needs the label too.
var LET_IN = ['OWNER', 'MEMBER', 'COLLABORATOR'], LABEL = 'on-page', FRESH = 60 * 1000;
function openComments(page, done) {
  var repo = page.issues, key = 'bubble-star-issues:' + repo, kept = null;
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo || '')) return;
  // GitHub answers 60 requests an hour to somebody who is not signed in, so one answer serves every page of a tab for a minute, and
  // no more. It was five minutes: Pietro sent a review, loaded its page again and did not find it (2 January 2027). The browser keeps the answer
  // for another minute unless it is told to ask whether it changed (no-cache)
  try { kept = JSON.parse(sessionStorage.getItem(key)); } catch (e) {}
  if (kept && Date.now() - kept.at < FRESH) { give(kept.list); return; }
  fetch('https://api.github.com/repos/' + repo + '/issues?state=open&per_page=100', { cache: 'no-cache', headers: { Accept: 'application/vnd.github+json' } })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (all) {
      var list = [];
      all.forEach(function (issue) {
        var named = (issue.labels || []).some(function (l) { return (l.name || l) === LABEL; });
        var by = sender(issue), own = LET_IN.indexOf(issue.author_association) >= 0 && (!by || by === (issue.user || {}).login);
        if (!issue.pull_request && (named || own)) list = list.concat(readIssue(issue, repo));
      });
      try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), list: list })); } catch (e) {}
      give(list);
    })
    .catch(function () {});   // no network, or too many requests: the page is as it was without them
  function plain(path) { return path.replace(/index\.html$/, ''); }
  function give(list) {
    done(list.filter(function (c) {   // the same source is the same page, also in a preview at another address
      return page.source && c.source ? c.source === page.source : c.page && plain(c.page) === plain(location.origin + location.pathname);
    }));
  }
}
function forgetIssues(page) { try { sessionStorage.removeItem('bubble-star-issues:' + page.issues); } catch (e) {} }   // the next look asks GitHub
function sender(issue) { return (/^@\u200b?([\w-]+) sent this review through /.exec(issue.body || '') || [])[1]; }
function readIssue(issue, repo) {   // the text of an export, back to its comments; [] for an issue that is not one
  // pan-pan puts an invisible space after an @, so that a name in a review calls nobody
  var body = (issue.body || '').replace(/\r\n/g, '\n').replace(/@\u200b/g, '@');
  var box = /```yaml\n(format: bubble-star\/1\n[\s\S]*?)\n```/.exec(body), out = [];
  if (!box) return out;
  function setting(name) {
    var line = new RegExp('^' + name + ': (".*")$', 'm').exec(box[1]);
    try { return line ? String(JSON.parse(line[1])) : ''; } catch (e) { return ''; }
  }
  var parts = body.slice(box.index + box[0].length).split(/^## (?=\d+\. |Talk \d+, )/m).slice(1);
  parts.forEach(function (part, i) {
    var end = part.indexOf('\n'), head = end < 0 ? part : part.slice(0, end), text = end < 0 ? '' : part.slice(end + 1);
    var around = /^Around it: “…([\s\S]*?)⟦([\s\S]*?)⟧([\s\S]*?)…”$/m.exec(text);
    if (around) text = text.slice(around.index + around[0].length);
    text = text.replace(/^\s*From page revision .*\n/, '').replace(/^\s*\(Not found on the page any more\.\)\n/, '').trim();
    text = text.replace(/\n*^!\[[^\]\n]*\]\(\S+\)$/gm, '').trim();   // the pictures are in the issue, and their names in the line before them
    if (!text) return;
    out.push({
      id: 'i' + issue.number + '-' + i, issue: true, page: setting('page'), source: setting('source'),
      quote: around ? around[2].trim() : '', prefix: around ? around[1] : '', suffix: around ? around[3] : '',
      where: head.replace(/^\d+\. /, '').replace(/^(Talk) .*/, '$1').replace(/ \(#[^)]*\)/, ''), text: text.replace(/^#+ /gm, ''),
      who: sender(issue) || (issue.user || {}).login || '', number: issue.number, answers: issue.comments || 0,
      url: 'https://github.com/' + repo + '/issues/' + issue.number
    });
  });
  return out;
}
