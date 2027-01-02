// The page "What this browser keeps" (docs/kept.nim): reads the comments and talks that Bubble Star left in this browser's localStorage,
// for every page of this site, and lets a reader choose some to copy or to delete. It sends nothing. Bubble Star itself is not needed here:
// what follows knows the names it stores things under (src/review.js, "part: store") and the text of its export. tests/kept.mjs compares
// the two texts, so a change to one that forgets the other fails there.
// With ?example in the address it shows made-up comments, and touches nothing.
(function () {
  'use strict';
  var host = document.getElementById('kept');
  if (!host) return;
  var example = new URLSearchParams(location.search).has('example');
  var memory = {};
  var store = {
    keys: function () { try { return Object.keys(example ? memory : localStorage); } catch (e) { return []; } },
    get: function (k) { try { return example ? memory[k] || null : localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { if (example) memory[k] = v; else localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    remove: function (k) { try { if (example) delete memory[k]; else localStorage.removeItem(k); } catch (e) {} }
  };
  function parsed(k, other) { try { return JSON.parse(store.get(k)) || other; } catch (e) { return other; } }
  function list(k) { var l = parsed(k, []); return Array.isArray(l) ? l : []; }
  function counted(n, what) { return n + ' ' + what + (n === 1 ? '' : 's'); }
  function sign(x) {   // as in src/review.js: a mark is of these words, and not of what they become later
    var t = (x.text || '') + '|' + (x.images || []).length, h = 0;
    for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
    return t.length + '.' + h;
  }
  var PICKED = 'bubble-star-picked:';   // what was copied here, one by one; Bubble Star's own mark is one time for a whole page

  // ---- what is kept: pages, each with its comments and talks
  var KINDS = [['bubble-star:', false, false], ['bubble-star-talks:', true, false], ['nimib-review:', false, true], ['nimib-talks:', true, true]];
  function readAll() {
    var pages = {}, known = {};
    KINDS.forEach(function (kind) {
      store.keys().forEach(function (k) {
        var at = k.lastIndexOf('@v');
        if (k.indexOf(kind[0]) !== 0 || at < 0) return;
        var name = k.slice(kind[0].length, at), old = kind[2], id = (old ? 'old ' : '') + name;
        var where = old ? {} : parsed('bubble-star-where:' + name, {});
        var since = store.get((old ? 'nimib-review-copied:' : 'bubble-star-copied:') + name);
        var p = pages[id] = pages[id] || { id: id, name: name, old: old, where: where, title: where.title || name, items: [], last: '',
          path: /^\/(?!\/)/.test(where.path || '') ? where.path : '', sent: old ? {} : parsed('bubble-star-sent:' + name, {}), picked: parsed(PICKED + id, {}) };
        list(k).forEach(function (x) {
          if (!x || !x.at || (!kind[1] && !x.text && !(x.images || []).length)) return;   // one left open and empty is not a comment
          var mark = x.id || x.at, twin = mark + ' ' + x.at;
          if (old && known[twin]) return;   // a copy of it came along to Bubble Star
          known[twin] = true;
          var state = p.picked[mark] === sign(x) || (since && x.at <= since) ? 'copied' : p.sent[mark] === sign(x) ? 'sent' : old && !since ? 'unknown' : 'waiting';
          p.items.push({ key: k, page: p, talk: kind[1], version: k.slice(at + 2), x: x, mark: mark, id: k + ' ' + mark, state: state });
          if (x.at > p.last) p.last = x.at;
        });
      });
    });
    return Object.keys(pages).map(function (id) { return pages[id]; }).filter(function (p) { return p.items.length; }).map(function (p) {
      p.items.sort(function (a, b) { return (parseInt(b.version, 10) || 0) - (parseInt(a.version, 10) || 0) || a.talk - b.talk || (a.x.at < b.x.at ? -1 : 1); });
      return p;
    }).sort(function (a, b) { return a.old - b.old || (a.last < b.last ? 1 : -1); });
  }

  // ---- the text, as Bubble Star's Export writes it: one review for each page
  function flat(s) { return String(s || '').replace(/\s+/g, ' '); }
  function textOf(p, items) {
    var notes = items.filter(function (i) { return !i.talk; }), talks = items.filter(function (i) { return i.talk; });
    var title = '“' + p.title + '”';
    if (p.path) title = '[' + title.replace(/[\\[\]]/g, '\\$&') + '](' + (location.origin + p.path).replace(/\(/g, '%28').replace(/\)/g, '%29') + ')';   // leads to the page
    var out = ['# Review of ' + title, '', '```yaml', 'format: bubble-star/1', 'title: ' + JSON.stringify(p.title)];
    if (p.path) out.push('page: ' + JSON.stringify(location.origin + p.path));
    if (p.where.source) out.push('source: ' + JSON.stringify(p.where.source)); else if (p.name !== p.path) out.push('kept_as: ' + JSON.stringify(p.name));
    out.push('exported: ' + JSON.stringify(new Date().toISOString()), 'comments: ' + notes.length, 'talks: ' + talks.length, 'made_with: "Bubble Star, what this browser keeps"', '```', '');
    notes.forEach(function (i, n) {
      var x = i.x, s = x.section;
      out.push('## ' + (n + 1) + '. ' + (!x.quote ? 'On the whole page' : (s && s.title ? 'In “' + s.title + '”' + (s.id ? ' (#' + s.id + ')' : '') : 'At the top') + (x.figure ? ', figure ' + x.figure : '')), '');
      if (i.version) out.push('From page revision ' + i.version + (x.commit ? ' (commit ' + x.commit + ')' : '') + '.', '');
      if (x.quote) out.push('> ' + flat(x.quote).trim(), '', 'Around it: “…' + flat(x.prefix) + '⟦' + flat(x.quote) + '⟧' + flat(x.suffix) + '…”', '');
      if (x.text) out.push(x.text, '');
      if (x.images && x.images.length) out.push('Screenshots: ' + x.images.map(function (src, k) { return shotName(i, n, k); }).join(', '), '');
    });
    talks.forEach(function (i, n) {
      out.push('## Talk ' + (n + 1) + ', ' + i.x.at.slice(0, 16).replace('T', ' ') + ' UTC, ' + i.x.lasted + ' long', '');
      if (i.version) out.push('From page revision ' + i.version + '.', '');
      out.push(i.x.text || '', '');
    });
    return out.join('\n');
  }
  function shotName(i, n, k) { return 'review-' + (i.version ? 'r' + i.version + '-' : '') + (n + 1) + '-' + (k + 1) + '.jpg'; }

  // ---- the page
  var pages = [], all = false, shown = {}, chosen = {};
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function button(text, does, cls) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', function () { does(b); }); return b; }
  function items() { return pages.reduce(function (l, p) { return l.concat(p.items); }, []); }
  function picked() { return items().filter(function (i) { return chosen[i.id] && shown[i.id]; }); }
  function view(every) {   // which ones are on the screen: they stay there while some are copied, until the next press
    all = every; shown = {}; chosen = {};
    items().forEach(function (i) { if (every || i.state === 'waiting') shown[i.id] = true; });
    draw();
  }
  var STATES = { waiting: 'not copied yet', copied: 'copied', sent: 'sent', unknown: 'nobody knows if it was copied' };
  function dayOf(at) {
    var d = new Date(at);
    return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }
  function card(i) {
    var c = el('div', 'kept-item'), label = el('label'), box = el('input'), words = el('div', 'kept-words');
    box.type = 'checkbox'; box.checked = !!chosen[i.id];
    box.addEventListener('change', function () { if (box.checked) chosen[i.id] = true; else delete chosen[i.id]; bar(); });
    if (i.x.quote) words.append(el('q', '', flat(i.x.quote).trim()));
    words.append(el('p', 'kept-text', String(i.x.text || '').replace(/^#+ /gm, '').trim()));
    (i.x.images || []).forEach(function (src) { if (/^data:image\//.test(src)) { var g = el('img'); g.src = src; g.alt = 'A screenshot of the comment'; words.append(g); } });
    label.append(box, words);
    c.append(label, el('p', 'kept-about', [i.talk ? 'talk, ' + i.x.lasted : 'comment', i.version && 'page revision ' + i.version, dayOf(i.x.at)].filter(Boolean).join(' · ') + ' · '));
    c.lastChild.append(el('b', i.state, STATES[i.state]));
    return c;
  }
  var line = el('p', 'kept-sum'), choice = el('div', 'kept-choice'), body = el('div'), foot = el('div', 'kept-bar'), byHand = el('textarea');
  choice.setAttribute('role', 'group'); choice.setAttribute('aria-label', 'Which ones are shown'); foot.setAttribute('data-no-talk', '');
  byHand.hidden = true; byHand.readOnly = true; byHand.setAttribute('aria-label', 'The text to copy');
  host.append(line, choice, body, byHand, foot);
  function draw() {
    var l = items(), talks = l.filter(function (i) { return i.talk; }).length, waits = l.filter(function (i) { return i.state === 'waiting'; }).length;
    var room = store.keys().reduce(function (n, k) { return /^(bubble-star|nimib-(review|talks))/.test(k) ? n + k.length + (store.get(k) || '').length : n; }, 0) / 5e4;   // in %, of about 5 million characters
    line.textContent = !l.length ? 'This browser keeps no comments for ' + (location.host || 'this site') + '.'
      : (example ? 'An example, with made-up comments: ' : '') + counted(l.length - talks, 'comment') + ' and ' + counted(talks, 'talk') + ', on ' + counted(pages.length, 'page') +
        '. They fill ' + (room < 1 ? 'less than 1%' : 'about ' + Math.round(room) + '%') + ' of the room a browser gives a site.';
    choice.textContent = ''; choice.hidden = !l.length;
    [['Not copied yet: ' + waits, false], ['All: ' + l.length, true]].forEach(function (c) {
      var b = button(c[0], function () { view(c[1]); }); b.setAttribute('aria-pressed', c[1] === all); choice.append(b);
    });
    body.textContent = '';
    pages.forEach(function (p) {
      var here = p.items.filter(function (i) { return shown[i.id]; });
      if (!here.length) return;
      var part = el('section'), head = el('h3'), every = here.every(function (i) { return chosen[i.id]; });
      if (p.path) { var a = el('a', '', p.title); a.href = p.path + '?review'; head.append(a); } else head.textContent = p.title;
      part.append(head);
      if (p.old) part.append(el('p', 'kept-about', 'From the review mode before Bubble Star'));
      if (here.length > 1) part.append(button(every ? 'Select none of these' : 'Select these ' + here.length, function () {
        here.forEach(function (i) { if (every) delete chosen[i.id]; else chosen[i.id] = true; }); draw();
      }, 'kept-these'));
      here.forEach(function (i) { part.append(card(i)); });
      body.append(part);
    });
    if (l.length && !body.firstChild) body.append(el('p', '', 'Everything was copied or sent. Press “All” to read it again.'));
    bar();
  }
  function bar(said) {
    var l = picked(), total = Object.keys(shown).length;
    foot.textContent = ''; foot.hidden = !total;
    foot.append(el('span', '', said || (l.length ? l.length + ' selected' : 'None selected')));
    if (!l.length) { foot.append(button('Select all ' + total, function () { Object.keys(shown).forEach(function (id) { chosen[id] = true; }); draw(); })); return; }
    foot.append(button('Delete', function (b) {
      if (!b.dataset.sure) { b.dataset.sure = 'yes'; b.textContent = 'Delete ' + l.length + '?'; return; }
      remove(l);
    }, 'kept-delete'), button('Copy', function () { copy(l); }, 'kept-copy'));
  }
  function copy(l) {
    var text = pages.map(function (p) { var some = l.filter(function (i) { return i.page === p; }); return some.length ? textOf(p, some) : ''; }).filter(Boolean).join('\n');
    function done() {
      byHand.hidden = true;
      pages.forEach(function (p) {
        var some = l.filter(function (i) { return i.page === p; });
        if (!some.length) return;
        some.forEach(function (i) { p.picked[i.mark] = sign(i.x); i.state = 'copied'; });
        store.set(PICKED + p.id, JSON.stringify(p.picked));
      });
      chosen = {}; draw(); bar('Copied ' + l.length + ' ✓');
    }
    function hand() {   // no clipboard here: the text itself, to copy by hand
      byHand.value = text; byHand.hidden = false; byHand.focus(); byHand.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      if (ok) done(); else bar('Copy the text above');
    }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, hand); else hand();
  }
  function remove(l) {
    l.forEach(function (i) {
      var left = list(i.key).filter(function (x) { return (x.id || x.at) !== i.mark; });
      if (left.length) store.set(i.key, JSON.stringify(left)); else store.remove(i.key);
      delete shown[i.id]; delete chosen[i.id];
    });
    pages = readAll(); draw(); bar('Deleted ' + l.length);
  }
  function load() { pages = readAll(); view(!items().some(function (i) { return i.state === 'waiting'; })); }

  if (example) {
    var put = function (k, v) { memory[k] = typeof v === 'string' ? v : JSON.stringify(v); };
    var note = function (id, quote, title, text, at) { return { id: id, quote: quote, prefix: 'before it ', suffix: ' after it', section: { title: title, id: title.toLowerCase().replace(/\W+/g, '-') }, text: text, at: at }; };
    put('bubble-star-where:tea/docs/plan.nim', { path: '/tea/plan/', title: 'The plan · Tea', source: 'docs/plan.nim' });
    put('bubble-star:tea/docs/plan.nim@v7', [note('1', 'in the coming weeks', 'What comes next', 'Which weeks? Say a month.', '2026-12-30T17:20:00Z'), note('2', 'the second kettle', 'Kettles', 'I did not know there was a first one.', '2026-12-30T17:22:00Z')]);
    put('bubble-star-where:tea/docs/index.nim', { path: '/tea/', title: 'Tea', source: 'docs/index.nim' });
    put('bubble-star-talks:tea/docs/index.nim@v12', [{ at: '2027-01-01T09:05:00Z', lasted: '0:24', taps: 1, text: '### 1. In “Leaves” (#leaves), at 0:03\n\nI like this picture [tap 1] but the colours are too close, I cannot tell the green tea from the white one.\n\n- tap 1, at 0:05: the picture “Six kinds of leaves”' }]);
    put('bubble-star:tea/docs/index.nim@v12', [note('3', '', '', 'The first line is very good.', '2027-01-01T09:02:00Z'), note('4', 'steep', 'Water', 'A link to what this means would help.', '2027-01-01T09:03:00Z')]);
    put('bubble-star-where:tea/docs/cups.nim', { path: '/tea/cups/', title: 'Cups · Tea', source: 'docs/cups.nim' });
    put('bubble-star:tea/docs/cups.nim@v3', [note('5', 'a handle', 'Shapes', 'Show one from the side too.', '2026-12-28T08:00:00Z')]);
    put('bubble-star-copied:tea/docs/cups.nim', '2026-12-28T08:10:00Z');
  }
  load();
  if (!example) {   // another tab wrote or copied something, or the reader came back with the back button
    window.addEventListener('storage', function () { if (!picked().length) load(); });
    window.addEventListener('pageshow', function (e) { if (e.persisted) load(); });
  }
})();
